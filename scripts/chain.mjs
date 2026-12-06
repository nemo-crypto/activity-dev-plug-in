const rawPort = process.env.LOCAL_CHAIN_PORT ?? '8545';
const port = Number(rawPort);
if (!/^\d+$/.test(rawPort) || port > 65535) {
  console.error('LOCAL_CHAIN_PORT 必须是 0 到 65535 的整数，0 表示自动选择端口。');
  process.exit(1);
}

const { startChain } = await import('./local-chain.mjs');
const { server, rpc, address, account } = await startChain(port).catch(error => {
  if (error.code === 'EADDRINUSE') {
    console.error(`本地链端口 ${port} 已被占用，可运行 LOCAL_CHAIN_PORT=0 npm run chain 自动选择端口。`);
  } else {
    console.error(`本地教学链启动失败：${error.message}`);
  }
  process.exit(1);
});
console.log(
  `本地教学链已启动：${rpc}\nChain ID: 31337\nCounter: ${address}\n测试账户: ${account}\n\n在网页输入 Counter 地址，或在 .env.local 中设置：\nVITE_COUNTER_ADDRESS=${address}\nVITE_LOCAL_RPC_URL=${rpc}\n\n钱包测试助记词（公开测试数据，仅本地无价值资产）：\ntest test test test test test test test test test test junk\n\n停止后链上状态将丢失。`,
);
let closing = false;
async function close() {
  if (closing) return;
  closing = true;
  await server.close();
  process.exit(0);
}
process.on('SIGINT', close);
process.on('SIGTERM', close);
