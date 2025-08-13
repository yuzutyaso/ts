const express = require('express');
const { spawn } = require('child_process');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const port = 3000;

const server = app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});

const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, 'public')));

wss.on('connection', ws => {
  console.log('Client connected');

  ws.on('message', message => {
    const command = message.toString();
    console.log(`Received command: ${command}`);

    // yt-dlpコマンドを安全に実行
    const [cmd, ...args] = command.split(' ');
    
    // yt-dlp以外のコマンドは実行しないように制限
    if (cmd !== 'yt-dlp') {
      ws.send('Error: Only "yt-dlp" command is allowed.');
      return;
    }

    const child = spawn(cmd, args);

    child.stdout.on('data', data => {
      ws.send(data.toString());
    });

    child.stderr.on('data', data => {
      ws.send(`Error: ${data.toString()}`);
    });

    child.on('close', code => {
      ws.send(`Process exited with code ${code}`);
    });
  });

  ws.on('close', () => {
    console.log('Client disconnected');
  });
});
