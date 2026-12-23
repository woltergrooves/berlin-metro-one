// Berlin Life — zoo/map: where everything is (OpenStreetMap and the survey, city metres), when the garden is open and who is fed when.
export const ANTE = { x: -4848.4, z: 1234, yaw: -1.117 }, HIPPO = { x: -4892, z: 1030, yaw: 0 }, AQUA = { x: -4612, z: 1390, yaw: 0.295 }, PANDA = { x: -4767.5, z: 1205.5, yaw: -0.515 };
export const ROCK = { x: -4926.5, z: 1378 }, POOL = { x: -4629, z: 1068 }, CAGE = { x: -4831.5, z: 1376, yaw: -0.14 };
/** Outlines of the enclosures: P where the animals walk, fence = the part that gets a fence (indices from, to; closed when missing). */
export const YARD = {
  giraffe: { P: [[-4917, 1243], [-4911, 1246.5], [-4897, 1242.5], [-4891, 1247], [-4886, 1259], [-4872, 1252], [-4877, 1238], [-4875.5, 1222], [-4873, 1211], [-4872, 1199], [-4879, 1197.5], [-4890.5, 1209.5], [-4913, 1223.5], [-4916, 1229]], F: [[-4865.6, 1252.8], [-4885.6, 1262.7], [-4892.4, 1247.7], [-4896.7, 1243.7], [-4911.6, 1248], [-4918, 1243.9], [-4917.4, 1228.6], [-4914.3, 1223.2], [-4889.5, 1208], [-4876.7, 1192.7], [-4852.3, 1187.4], [-4850, 1192.7], [-4845.5, 1193.3], [-4838.5, 1189.9], [-4830.3, 1197.4], [-4826.1, 1209]] },
  antelope: { P: [[-4869, 1206], [-4869, 1195], [-4853, 1191], [-4849, 1195.5], [-4838, 1192.5], [-4832, 1198.5], [-4830, 1208], [-4838, 1209.5], [-4847, 1203.5]] },
  elephant: { P: [[-4976, 1169], [-4968, 1172], [-4962, 1186], [-4938, 1198], [-4937, 1204], [-4945, 1217], [-4953, 1223], [-4957, 1233], [-4964, 1239], [-4990, 1229], [-4978, 1186]], F: [[-4999.2, 1231.2], [-4961.9, 1243.1], [-4960, 1234.9], [-4952.5, 1232.2], [-4949, 1222], [-4941.3, 1217.4], [-4933.1, 1202.4], [-4933.6, 1197.4], [-4960.1, 1183.6], [-4967.1, 1167.8], [-4976.2, 1164.5], [-4982.5, 1172.6]] },
  panda: { P: [[-4811, 1211], [-4818, 1190], [-4813, 1178], [-4777, 1171.5], [-4771, 1177], [-4786, 1207], [-4790, 1222]], F: [[-4783.7, 1231.2], [-4813.8, 1212.8], [-4821, 1189.7], [-4815.1, 1175.4], [-4776, 1168.5], [-4766.2, 1175.7]] },
  bison: { P: [[-4775.5, 1136], [-4766, 1152.5], [-4792.5, 1159], [-4795, 1149], [-4789, 1145.5]], F: [] },
  lion: { P: [[-4651, 1344], [-4671, 1344.5], [-4682, 1331], [-4685, 1312], [-4662, 1319], [-4644, 1333]], F: [] },
  flamingo: { P: [[-5030, 1282], [-5021, 1311], [-5012, 1313], [-5013, 1303], [-4996, 1291], [-4998, 1281], [-5012, 1277], [-5024, 1279]], F: [[-5036.2, 1282.9], [-5034.4, 1277.5], [-5018.8, 1275], [-5011.1, 1270], [-5003.2, 1252.6], [-4990.7, 1246.5], [-4954.9, 1255], [-4946.6, 1251.3], [-4932.5, 1261.5]] },
  baboon: { P: [[-4936.5, 1373], [-4928, 1368], [-4921, 1369], [-4915.3, 1375], [-4915, 1383], [-4921, 1387.6], [-4931.5, 1386], [-4938, 1379.8]], F: [] },
  gorilla: { P: [[-4911, 1326], [-4918, 1314], [-4929, 1314], [-4926, 1324], [-4924, 1339], [-4913, 1342], [-4910, 1335]], F: [] },
  penguin: { P: [[-4666, 1072], [-4661, 1074], [-4655, 1075], [-4655.6, 1077.4], [-4665, 1075.6]], F: [[-4654.2, 1072.6], [-4654.9, 1079.2]] },
};
export const POOL_OUT = [[-4607.8, 1084.8], [-4627.7, 1089.8], [-4639.5, 1078.7], [-4644.1, 1070.7], [-4639, 1064], [-4638.7, 1053.7], [-4629.1, 1047.4], [-4617.1, 1047.6], [-4616.7, 1050.7], [-4621, 1056.7], [-4619.9, 1063.1], [-4625.4, 1065.4], [-4627, 1075.4], [-4615.7, 1081.1], [-4612.1, 1079.2]];
export const ROCK_OUT = [[-4939.4, 1371.8], [-4929.1, 1365.1], [-4920.4, 1366.8], [-4912.8, 1374], [-4911.9, 1384.1], [-4920, 1390.8], [-4932.6, 1388.9], [-4941.4, 1379.9]];
/** The garden inside its walls, a little simplified: closing time, trees and the ticket look at this. */
export const GARDEN = [[-4447, 1070], [-4438, 1100], [-4409, 1123], [-4431, 1147], [-4437, 1177], [-4421, 1260], [-4412, 1290], [-4404, 1333], [-4562, 1380], [-4566, 1361], [-4590, 1364], [-4598, 1366], [-4664, 1385], [-4660, 1415], [-4676, 1420], [-4692, 1425], [-4710, 1430], [-4744, 1400], [-4759, 1389], [-4877, 1409], [-4914, 1406], [-4966, 1395], [-4987, 1382], [-5022, 1355], [-5070, 1308], [-5016, 1200], [-5013, 1150], [-5006, 1131], [-5004, 1119], [-5011, 1101], [-5042, 1069], [-5019, 988], [-4981, 860], [-4971, 847], [-4938, 822], [-4910, 811], [-4847, 837], [-4717, 919], [-4667, 955], [-4644, 968], [-4595, 1007], [-4513, 1046], [-4478, 1068]];
/** Two gates: you stand at (x, z), inside you come out at (X, Z). */
export const GATES = [{ n: 'Elefantentor', x: -4669.6, z: 1434.4, r: 3.2, X: -4681, Z: 1409, yaw: 0.25, out: Math.PI + 0.3 }, { n: 'Löwentor', x: -5024.5, z: 1126.5, r: 4, X: -4988, Z: 1128, yaw: -1.6, out: 1.2 }];
export const open = down => [9, Math.max(16.5, Math.min(18.5, down))];
/** Feeding by the clock: hour, where you stand, reach, animal, who gets what. */
export const MEALS = [
  { h: 10.5, id: 'panda', x: -4823.5, z: 1184, r: 7, n: 'pandas', eat: [-4812, 1187], food: 'bamboo', say: ['Thirty kilos of bamboo, and he takes the longest stalk first. He peels it like a carrot, without looking.', 'The pandas have the noisiest breakfast in Berlin. It sounds like somebody walking over crisps.', 'She has fallen asleep with the stalk in her mouth. The stalk moves. She is still eating.'] },
  { h: 11.5, id: 'giraffe', x: -4900.5, z: 1212.5, r: 7, n: 'giraffes', eat: [-4896, 1218], food: 'branches', say: ['A tongue as long as your forearm, and blue. It goes round a branch and comes back with the leaves.', 'The keeper holds the branch as high as he can. The giraffe has to bend down for it.', 'One of them licks the lamp first. The lamp tastes of lamp. Then the branch.'] },
  { h: 12.5, id: 'elephant', x: -4933, z: 1215, r: 8, n: 'elephants', eat: [-4943.5, 1211], food: 'hay and beetroot', say: ['The oldest cow gets the beetroots first. Nobody argues. Everybody watches.', 'One puts the hay on her back instead of into her mouth. Hats are for later.', 'The small one steals a carrot from under its aunt and is very bad at looking innocent.'] },
  { h: 13.5, id: 'penguin', x: -4653, z: 1078.6, r: 3.2, n: 'penguins', eat: [-4657.4, 1076], food: 'sprats', say: ['They queue. Nobody taught them. One goes to the end of the queue again.', 'Every penguin gets its fish with a vitamin inside. Every penguin finds out and eats it anyway.'] },
  { h: 14.25, id: 'baboon', x: -4905.5, z: 1371, r: 4.5, n: 'baboons', eat: [-4918, 1376], food: 'vegetables', say: ['A bucket of vegetables flies over the wall. The big one takes the cucumber. He always takes the cucumber.', 'Two of them quarrel about a carrot. A third one eats it.', 'The old lady at the wall knows them all by name. They seem to know hers too.'] },
  { h: 15.25, id: 'sealion', x: -4645.5, z: 1077, r: 9, n: 'sea lions', eat: [-4638, 1071], food: 'herring', say: ['A herring in the air for half a second. Then no herring.', 'He claps for himself first. Then everybody else does too.', 'She balances the ball, drops it, and looks at the keeper as if it had been him.'] },
];
/** The meal that is going on now (20 minutes), or the next one. */
export const mealAt = h => MEALS.find(m => h >= m.h && h < m.h + 0.34), nextMeal = h => MEALS.find(m => m.h > h);
export const hhmm = h => `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
export const LOCK = { x: -4930, z: 768.6, yaw: -0.3978 }, KRUG = { x: -4922.3, z: 790.5, yaw: -0.3978 }, WITT = { x: -4474.8, z: 1854.7, yaw: -0.349 }, AMERIKA = { x: -5312, z: 1306, yaw: -0.663 }, CLOCK_DOOR = { x: -4848.5, z: 1530.5, yaw: Math.PI };
/** The way of the cart, kitchen to elephants. */
export const ROUTE = [[-4826, 1134], [-4829, 1142], [-4852, 1152], [-4872, 1169], [-4890, 1184], [-4910, 1184.5], [-4923, 1184], [-4927, 1190], [-4929, 1206], [-4932.5, 1212]];
