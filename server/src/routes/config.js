import express from "express";
import { getCatalog } from "../services/sportsDataProvider.js";

const router = express.Router();

router.get("/catalog", (_req, res) => {
  return res.json(getCatalog());
});

export default router;
