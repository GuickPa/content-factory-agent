import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import { generateImage } from './image.js';
import { randomId, resolveFormat } from '../utils.js';

export async function generateVideo({ text, template, format, assets, duration = 15 }) {
  const { width, height } = resolveFormat(format);
  const outputPath = path.resolve('output', `${randomId()}.mp4`);

  // Generate a still frame as base
  const framePath = await generateImage({ text, template, format, assets });

  return new Promise((resolve, reject) => {
    let cmd = ffmpeg()
      .input(framePath)
      .loop(duration)
      .outputOptions([
        `-t ${duration}`,
        '-pix_fmt yuv420p',
        `-vf scale=${width}:${height}`
      ]);

    if (assets?.audio) {
      cmd = cmd.input(path.resolve(assets.audio)).outputOptions(['-shortest']);
    }

    cmd
      .output(outputPath)
      .on('end', () => resolve(outputPath))
      .on('error', reject)
      .run();
  });
}
