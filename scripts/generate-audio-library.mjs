import { readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const sourceRoot = path.join(root, "files");
const output = path.join(root, "app", "audio-library.generated.ts");
const pattern = /^(\d{2})-(\d{2})(?:\.(\d+))?\.mp3$/;

async function readTracks(folder, mode) {
  const names = await readdir(path.join(sourceRoot, folder));
  return names.flatMap((file) => {
    const match = file.match(pattern);
    if (!match) return [];
    return [{
      lesson: match[1],
      segment: match[2],
      order: match[3] ? Number(match[3]) : 1,
      file,
      src: `/files/${folder}/${file}`,
      mode,
    }];
  });
}

function groupByLesson(tracks) {
  const lessons = new Map();
  for (const track of tracks) {
    if (!lessons.has(track.lesson)) lessons.set(track.lesson, new Map());
    const segments = lessons.get(track.lesson);
    if (!segments.has(track.segment)) segments.set(track.segment, []);
    segments.get(track.segment).push(track);
  }
  return lessons;
}

function toLessons(groups, completeByKey, includeComplete) {
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, segments]) => ({
      id,
      segments: [...segments.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([segmentId, tracks]) => {
          const ordered = [...tracks].sort((a, b) => a.order - b.order || a.file.localeCompare(b.file));
          const complete = completeByKey.get(`${id}-${segmentId}`);
          return {
            id: segmentId,
            complete: includeComplete && complete ? complete : null,
            tracks: ordered.map((track, index) => ({ ...track, order: index + 1 })),
          };
        }),
    }));
}

const conversation = await readTracks("會話演練", "conversation");
const role = await readTracks("角色演練", "role");
const completeByKey = new Map(conversation.map((track) => [`${track.lesson}-${track.segment}`, track]));
const data = {
  counts: { conversation: conversation.length, role: role.length, total: conversation.length + role.length },
  conversation: toLessons(groupByLesson(conversation), completeByKey, false),
  role: toLessons(groupByLesson(role), completeByKey, true),
};

await writeFile(output, `// 由 scripts/generate-audio-library.mjs 自動產生，請勿手動編輯。\nexport const audioLibrary = ${JSON.stringify(data, null, 2)} as const;\n`);
console.log(`Generated ${path.relative(root, output)} (${data.counts.total} audio files)`);
