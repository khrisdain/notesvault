const { createApp } = require('./app');
const { createDb } = require('./db');

const port = process.env.PORT || 3000;
createApp(createDb(process.env.DB_FILE || 'notes.db')).listen(port, () => {
  console.log(`notesvault listening on ${port}`);
});
