# copies the finished work to the shared folder
S=/mnt/project-files/city-sources; cd ~/g; mkdir -p $S/game/{sites,town,tools}
cp src/engine/sites/{city-plan.js,city-plans.json,city-grades.json,town-kit.js,site.js} assets/land/sites.json $S/game/sites/; cp assets/town/mt*.txt $S/game/town/; cp tools/city-heights.mjs tools/city-grades.mjs $S/game/tools/
cd ~/kit; cp mon2.py mon3.py town.py all.py pack4.mjs run.sh view.py look2.py $S/town-kit/ ; cd ~/w; cp apply.py mon_patch.py land.py hold.js hold.sh go.sh fly.sh uv.py views.sh lane.sh save.sh rebase.sh $S/tools/; mkdir -p $S/tools/views $S/tools/orig; cp views/* $S/tools/views/; cp orig/* $S/tools/orig/
