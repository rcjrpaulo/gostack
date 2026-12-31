const app = require('./app');

const port = process.env.PORT || 3333;

// No Express 5 o erro de porta ocupada chega aqui, no callback do listen.
app.listen(port, error => {
  if (error) {
    throw error;
  }

  console.log(`> App listening in port ${port}`);
});
