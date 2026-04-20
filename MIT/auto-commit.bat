@echo off
cd /d "d:\MIT-2"
git add .
git commit -m "Auto-commit: %date% %time%"
git push origin master
echo Commit completed at %date% %time%