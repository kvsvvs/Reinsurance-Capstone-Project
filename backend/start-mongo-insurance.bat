@echo off
title MongoDB - Insurance Replica Set

echo Starting MongoDB replica set for Insurance project...
echo.

start "mongo-rs-insurance" "C:\Program Files\MongoDB\Server\8.2\bin\mongod.exe" ^
  --port 27018 ^
  --dbpath C:\mongodb-rs\insurance ^
  --replSet rs-insurance ^
  --bind_ip localhost

echo.
echo MongoDB started on port 27018
echo You can now start the Node server.
