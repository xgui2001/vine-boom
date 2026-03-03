import * as vscode from 'vscode';
import * as path from 'path';
import * as cp from 'child_process';

export function activate(context: vscode.ExtensionContext) {
  console.log('vine-boom: extension activated'); 

  // Fired whenever a VS Code Task process ends (e.g. npm run build, make, etc.)
  const listener = vscode.tasks.onDidEndTaskProcess(event => {
    console.log('vine-boom: task ended with exit code', event.exitCode); 
    // exitCode of 0 = success, anything else = failure
    if (event.exitCode !== 0) {
      playVineBoom(context);
    }
  });

  // Dispose the listener when the extension is deactivated
  context.subscriptions.push(listener);
}

function playVineBoom(context: vscode.ExtensionContext) {
  // Resolve the absolute path to the bundled sound file
  const soundPath = path.join(context.extensionPath, 'sounds', 'vine-boom.mp3');

  // Play audio using a platform-specific shell command — no extra npm deps needed
  const command = process.platform === 'win32'
    ? `powershell -c (New-Object Media.SoundPlayer "${soundPath}").PlaySync()`  // Windows
    : process.platform === 'darwin'
    ? `afplay "${soundPath}"`   // macOS
    : `paplay "${soundPath}"`; // Linux (PulseAudio); swap for `aplay` if needed

  // Fire and forget — we don't need to await this
  cp.exec(command, err => {
    if (err) {
      console.error('vine-boom: failed to play sound', err);
    }
  });
}

export function deactivate() {}