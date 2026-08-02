import { Controller, Get, NotFoundException, Param, Res } from '@nestjs/common';
import { FastifyReply } from 'fastify';
import { createReadStream, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

// Choros dos pals: .ogg pré-extraídos do AKB_Voice_PalCry.bnk do jogo (o choro
// mais longo de cada pal — o grito de apresentação). Variantes (BOSS_, skins)
// caem no choro do pal base.
const CRY_ROOT = resolve(__dirname, '..', '..', 'WwiseAudio', 'PalCry');

@Controller('pal-cry')
export class PalCryController {
  @Get(':palId')
  serve(@Param('palId') palId: string, @Res() reply: FastifyReply) {
    // Allowlist de caracteres: nada de path traversal por aqui.
    if (!/^[A-Za-z0-9_]+$/.test(palId)) throw new NotFoundException('Cry not found');

    for (const candidate of this.candidates(palId)) {
      const filePath = join(CRY_ROOT, `${candidate}.ogg`);
      if (existsSync(filePath)) {
        reply.header('Content-Type', 'audio/ogg');
        reply.header('Cache-Control', 'public, max-age=31536000, immutable');
        return reply.send(createReadStream(filePath));
      }
    }

    throw new NotFoundException(`Cry for '${palId}' not found`);
  }

  private candidates(palId: string) {
    const noPrefix = palId.replace(/^(BOSS_|Boss_|PREDATOR_|Predator_|RAID_|Raid_)/, '');
    const noSkin = noPrefix.replace(/_Skin\d+$/i, '').replace(/_Oilrig$/i, '');
    // Progressivo: CaptainPenguin_Black -> CaptainPenguin (variante sem choro próprio).
    const progressive = noSkin
      .split('_')
      .map((_, index, parts) => parts.slice(0, parts.length - index).join('_'))
      .filter(Boolean);
    return [...new Set([palId, noPrefix, noSkin, ...progressive])];
  }
}
