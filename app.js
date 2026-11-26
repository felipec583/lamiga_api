import express from "express";

import { env } from "./config/env.js";

const app = express();

app.listen(env.port, () => {
  console.log(`API listening on port ${env.port}`);
});
