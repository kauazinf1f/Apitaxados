import { spawn } from 'child_process';

// Execute the simple JavaScript server
const child = spawn('node', ['server.cjs'], {
  stdio: 'inherit',
  cwd: process.cwd()
});

child.on('error', (error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});

child.on('exit', (code) => {
  process.exit(code || 0);
});
