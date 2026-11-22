import base64
import os
import json
import numpy as np
from PIL import Image

bgs = {
    'bg1': 'assets/bg_level1.jpg',
    'bg2': 'assets/bg_level2.jpg',
    'bg3': 'assets/bg_level3.jpg'
}

targets = [
    'ant', 'leaf', 'butterfly', 'turtle',
    'ladybug', 'caterpillar', 'ants_crumb', 'forest_creature',
    'jellyfish', 'hermit_crab', 'starfish', 'treasure_chest'
]

data = {'backgrounds': {}, 'targets': {}, 'silhouettes': {}}

for k, path in bgs.items():
    with open(path, 'rb') as f:
        data['backgrounds'][k] = 'data:image/jpeg;base64,' + base64.b64encode(f.read()).decode('utf-8')

for name in targets:
    path = f'assets/targets_cutout/{name}.png'
    with open(path, 'rb') as f:
        data['targets'][name] = 'data:image/png;base64,' + base64.b64encode(f.read()).decode('utf-8')

    # Also generate a pre-rendered clean silhouette
    im = Image.open(path).convert('RGBA')
    arr = np.array(im)
    arr[:, :, 0] = 30
    arr[:, :, 1] = 41
    arr[:, :, 2] = 59 # Slate dark color #1E293B
    arr[:, :, 3] = (arr[:, :, 3] * 0.75).astype(np.uint8)
    sil_im = Image.fromarray(arr)
    sil_path = f'assets/targets_cutout/{name}_sil.png'
    sil_im.save(sil_path, 'PNG')

    with open(sil_path, 'rb') as f:
        data['silhouettes'][name] = 'data:image/png;base64,' + base64.b64encode(f.read()).decode('utf-8')

with open('js/assets_data.js', 'w', encoding='utf-8') as f:
    f.write('// assets_data.js - Embedded High-Resolution Illustrated Game Assets (Transparent Cutouts)\n')
    f.write('(function(root) {\n')
    f.write('  var ASSETS = ' + json.dumps(data) + ';\n')
    f.write('  if (typeof module === "object" && module.exports) {\n')
    f.write('    module.exports = ASSETS;\n')
    f.write('  } else {\n')
    f.write('    root.GAME_ASSETS = ASSETS;\n')
    f.write('  }\n')
    f.write('})(typeof self !== "undefined" ? self : this);\n')

print('Generated js/assets_data.js! Size:', os.path.getsize('js/assets_data.js'), 'bytes')
