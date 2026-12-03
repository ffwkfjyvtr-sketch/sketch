import json,sys
d=json.load(open(sys.argv[1]))
print("games",d['games'],"secs",d['secs'],"errors",d['errors'][:3])
print("overall avg turns",d['overallAvgTurns'])
for k,v in d['formats'].items(): print(f"  {k:6} avg {v['avgTurns']:6} med {v['median']:4} p90 {v['p90']:4} max {v['max']:4} timeouts {v['timeouts']} draws {v['draws']} firstWins {v['firstWins']}/{v['games']}")
print("perTurn",d['perTurn']); print("actions",d['actions'])
print("dmgBy",d['dmgBy']); print("healBy",d['healBy'])
print("lowPlay",[(c['id'],c['drawn'],c['playRate']) for c in d['lowPlay']])
