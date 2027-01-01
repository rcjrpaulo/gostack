const app = require('./app');

const port = process.env.PORT || 3333;

// In Express 5 the "port in use" error arrives here, in the listen callback.
app.listen(port, error => {
  if (error) {
    throw error;
  }

  console.log(`> App listening in port ${port}`);
});
