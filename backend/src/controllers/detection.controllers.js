import { Detection } from "../models/detection.models.js";

const addDetection = async (req, res) => {
  const { personDetected, confidence } =
    req.body;

  const detection =
    await Detection.create({
      personDetected,
      confidence,
    });

  return res.status(201).json({
    success: true,
    data: detection,
  });
};

const getLatestDetection =
  async (req, res) => {
    const detection =
      await Detection.findOne().sort({
        createdAt: -1,
      });

    return res.json({
      success: true,
      data: detection,
    });
  };

export {
  addDetection,
  getLatestDetection,
};