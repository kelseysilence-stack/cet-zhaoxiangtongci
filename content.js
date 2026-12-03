"use strict";

const pack = {
  "title": "找相同词 · 四六级长篇匹配",
  "groups": [
    {
      "id": "warmup",
      "title": "第一组｜河边的灯笼节",
      "hintMode": true,
      "paragraphs": {
        "A": "A small turtle ran the lantern workshop beside the river. When rain soaked the paper lanterns, the turtle moved the workshop under a wooden shelter. Dry lanterns were hung there before sunset.",
        "B": "An otter tested a floating stage for the festival. The stage tilted whenever a heavy drum was placed near the edge. Moving the drum to the center made the stage steady.",
        "C": "A squirrel prepared a basket of silver bells for the evening parade. The squirrel wrapped each bell in cloth so that the bells would stay quiet during transport. The cloth came off at the riverbank.",
        "D": "A duck painted arrows on a series of flat stones. The arrows marked the path from the bridge to the festival entrance. The duck checked the path again after the stones had dried.",
        "E": "A fox kept a spare roll of ribbon in a blue box. The ribbon was meant for gifts, but none of the festival decorations needed it. The box stayed closed all evening."
      },
      "questions": [
        {
          "id": "warmup-1",
          "statement": "The turtle moved the lantern workshop under a shelter when rain soaked the paper lanterns.",
          "answer": "A",
          "hint": "turtle、lantern、workshop、shelter、rain。",
          "overlap": {
            "A": [
              "a",
              "lantern",
              "lanterns",
              "moved",
              "paper",
              "rain",
              "shelter",
              "soaked",
              "the",
              "turtle",
              "under",
              "when",
              "workshop"
            ],
            "B": [
              "a",
              "the"
            ],
            "C": [
              "a",
              "the"
            ],
            "D": [
              "a",
              "the"
            ],
            "E": [
              "a",
              "the"
            ]
          },
          "semantic": "A 段明确写雨淋湿纸灯笼后，乌龟把工作坊搬到木棚下；主体、原因、动作均吻合。",
          "evidence": "When rain soaked the paper lanterns, the turtle moved the workshop under a wooden shelter."
        },
        {
          "id": "warmup-2",
          "statement": "Moving the drum to the center helped the stage stay steady.",
          "answer": "B",
          "hint": "drum、center、stage、steady。",
          "overlap": {
            "A": [
              "the"
            ],
            "B": [
              "center",
              "drum",
              "moving",
              "stage",
              "steady",
              "the",
              "to"
            ],
            "C": [
              "stay",
              "the"
            ],
            "D": [
              "the",
              "to"
            ],
            "E": [
              "the"
            ]
          },
          "semantic": "B 段先说鼓在边缘使舞台倾斜，随后把鼓移到中心让舞台稳定；这里问的是移鼓的效果。",
          "evidence": "Moving the drum to the center made the stage steady."
        },
        {
          "id": "warmup-3",
          "statement": "The squirrel wrapped the bells in cloth to keep them quiet during transport.",
          "answer": "C",
          "hint": "squirrel、bells、cloth、quiet、transport。",
          "overlap": {
            "A": [
              "the"
            ],
            "B": [
              "the",
              "to"
            ],
            "C": [
              "bells",
              "cloth",
              "during",
              "in",
              "quiet",
              "squirrel",
              "the",
              "transport",
              "wrapped"
            ],
            "D": [
              "the",
              "to"
            ],
            "E": [
              "in",
              "the"
            ]
          },
          "semantic": "C 段明确说松鼠把每个铃铛用布包起来，目的是运输途中保持安静；主体和目的均吻合。",
          "evidence": "The squirrel wrapped each bell in cloth so that the bells would stay quiet during transport."
        },
        {
          "id": "warmup-4",
          "statement": "Arrows painted on stones marked the path from the bridge to the entrance.",
          "answer": "D",
          "hint": "arrows、stones、path、bridge、entrance。",
          "overlap": {
            "A": [
              "the"
            ],
            "B": [
              "the",
              "to"
            ],
            "C": [
              "the"
            ],
            "D": [
              "arrows",
              "bridge",
              "entrance",
              "from",
              "marked",
              "on",
              "painted",
              "path",
              "stones",
              "the",
              "to"
            ],
            "E": [
              "the"
            ]
          },
          "semantic": "D 段说明鸭子在石头上画箭头，箭头标出从桥到节日入口的路；E 段的彩带与路线无关。",
          "evidence": "The arrows marked the path from the bridge to the festival entrance."
        }
      ]
    },
    {
      "id": "transfer",
      "title": "第二组｜山岛种子档案馆",
      "hintMode": false,
      "paragraphs": {
        "A": "The seed archive kept its glass jars in a cool cellar. A damp corner spoiled the paper labels on several jars, so the labels were replaced with metal tags. A new cabinet kept the jars away from the damp wall.",
        "B": "A wind gauge stood on the roof of the archive. Its readings were copied onto a slate each morning. The gauge stopped recording during a storm, but the slate still held the earlier readings.",
        "C": "A copper tray held a test batch of seeds in the greenhouse. The tray was covered at night to keep insects out. During the day the cover was removed to let fresh air reach the seeds.",
        "D": "The archive displayed a model of the cool cellar. The model included glass jars, paper labels, and metal tags on a display board. No seeds were stored in the model, and no labels were replaced there.",
        "E": "The archive clock was repaired in a small shed. Its wooden case was polished, and a new spring made the clock run again. The clock was returned to the entrance before the next opening."
      },
      "questions": [
        {
          "id": "transfer-1",
          "statement": "Metal tags replaced the paper labels on jars in the archive cellar.",
          "answer": "A",
          "hint": "",
          "overlap": {
            "A": [
              "archive",
              "cellar",
              "in",
              "jars",
              "labels",
              "metal",
              "on",
              "paper",
              "replaced",
              "tags",
              "the"
            ],
            "B": [
              "archive",
              "on",
              "the"
            ],
            "C": [
              "in",
              "the"
            ],
            "D": [
              "archive",
              "cellar",
              "in",
              "jars",
              "labels",
              "metal",
              "on",
              "paper",
              "replaced",
              "tags",
              "the"
            ],
            "E": [
              "archive",
              "in",
              "the"
            ]
          },
          "semantic": "A 段明确说纸标签受潮后被金属牌替换；D 段只是模型展品，明确没有替换标签。",
          "evidence": "A damp corner spoiled the paper labels on several jars, so the labels were replaced with metal tags."
        },
        {
          "id": "transfer-2",
          "statement": "A new cabinet kept the jars away from the damp wall.",
          "answer": "A",
          "hint": "",
          "overlap": {
            "A": [
              "a",
              "away",
              "cabinet",
              "damp",
              "from",
              "jars",
              "kept",
              "new",
              "the",
              "wall"
            ],
            "B": [
              "a",
              "the"
            ],
            "C": [
              "a",
              "the"
            ],
            "D": [
              "a",
              "jars",
              "the"
            ],
            "E": [
              "a",
              "new",
              "the"
            ]
          },
          "semantic": "A 段明确说明新柜子让瓶子远离潮湿墙面；与上一题同段完全合法。",
          "evidence": "A new cabinet kept the jars away from the damp wall."
        },
        {
          "id": "transfer-3",
          "statement": "The earlier readings remained on the slate after the gauge stopped recording.",
          "answer": "B",
          "hint": "",
          "overlap": {
            "A": [
              "on",
              "the"
            ],
            "B": [
              "earlier",
              "gauge",
              "on",
              "readings",
              "recording",
              "slate",
              "stopped",
              "the"
            ],
            "C": [
              "the"
            ],
            "D": [
              "on",
              "the"
            ],
            "E": [
              "the"
            ]
          },
          "semantic": "B 段说风速计停止记录时，石板上仍保留早些时候的读数。",
          "evidence": "The gauge stopped recording during a storm, but the slate still held the earlier readings."
        },
        {
          "id": "transfer-4",
          "statement": "The greenhouse tray was covered at night to keep insects out.",
          "answer": "C",
          "hint": "",
          "overlap": {
            "A": [
              "the"
            ],
            "B": [
              "the"
            ],
            "C": [
              "at",
              "covered",
              "greenhouse",
              "insects",
              "keep",
              "night",
              "out",
              "the",
              "to",
              "tray",
              "was"
            ],
            "D": [
              "the"
            ],
            "E": [
              "the",
              "to",
              "was"
            ]
          },
          "semantic": "C 段直接交代夜里盖上托盘是为了阻止昆虫进入；白天移开盖子是另一动作。",
          "evidence": "The tray was covered at night to keep insects out."
        }
      ]
    }
  ]
};
