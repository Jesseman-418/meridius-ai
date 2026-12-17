from pathlib import Path
import shutil,struct
root=Path('public')
frames=Path('../render/frames')
for i in (0,284,484):shutil.copy(frames/f'{i}.webp',root/f'device-{i}.webp')
for first,end in [(0,180),(200,285),(400,485)]:
 for start in range(first,end,20):
  with (root/f'unit-{start}.bin').open('wb') as f:
   for i in range(start,min(end,start+20)):
    data=(frames/f'{i}.webp').read_bytes()
    f.write(struct.pack('<I',len(data)))
    f.write(data)
