#!/bin/bash
cd /Users/vedamsh/dev/VocabGrab
/usr/local/bin/node fix2.cjs || ~/.volta/bin/node fix2.cjs || $(which node) fix2.cjs
echo "Done"
