const { env } = require("./config/env");
const { app } = require("./app");

app.listen(env.PORT, () => {
  console.log(`GetZ API running on http://localhost:${env.PORT}`);
});
