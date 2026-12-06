# PowerShell, inside this folder:  .\push.ps1
# Replaces the old code on "main" (old code is saved as branch "old-nextjs-backup"). Netlify builds automatically after the push.
if (Test-Path .git) { Remove-Item -Recurse -Force .git }
git init -b main
git remote add origin https://github.com/ShirTory/Daffomart.git
git fetch origin main 2>$null
git push origin origin/main:refs/heads/old-nextjs-backup 2>$null
git add -A
git commit -m "DaffoMart: Next.js static site + Firebase"
git push -u origin main --force
