const clients = new Set();

const streamProductEvents = (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });

  res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);
  clients.add(res);

  const heartbeat = setInterval(() => {
    res.write(': heartbeat\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    clients.delete(res);
  });
};

const broadcastProductChange = (action, productId = null) => {
  const payload = JSON.stringify({
    type: 'products-updated',
    action,
    productId,
    timestamp: Date.now(),
  });

  for (const client of clients) {
    client.write(`event: products-updated\ndata: ${payload}\n\n`);
  }
};

module.exports = {
  streamProductEvents,
  broadcastProductChange,
};
