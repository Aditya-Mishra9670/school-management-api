const pool = require("../config/db");
const calculateDistance = require("../utils/distance");

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function parseCoordinate(value) {
  if (value === undefined || value === null || Array.isArray(value)) {
    return null;
  }

  if (typeof value === "string" && value.trim() === "") {
    return null;
  }

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function validateSchoolPayload(body) {
  const { name, address, latitude, longitude } = body;
  const parsedLatitude = parseCoordinate(latitude);
  const parsedLongitude = parseCoordinate(longitude);

  if (!isNonEmptyString(name)) {
    return { message: "Name is required and must be a non-empty string." };
  }

  if (!isNonEmptyString(address)) {
    return { message: "Address is required and must be a non-empty string." };
  }

  if (parsedLatitude === null || parsedLatitude < -90 || parsedLatitude > 90) {
    return { message: "Latitude is required and must be between -90 and 90." };
  }

  if (
    parsedLongitude === null ||
    parsedLongitude < -180 ||
    parsedLongitude > 180
  ) {
    return {
      message: "Longitude is required and must be between -180 and 180.",
    };
  }

  return {
    value: {
      name: name.trim(),
      address: address.trim(),
      latitude: parsedLatitude,
      longitude: parsedLongitude,
    },
  };
}

function validateLocationQuery(query) {
  const latitude = parseCoordinate(query.latitude);
  const longitude = parseCoordinate(query.longitude);

  if (latitude === null || latitude < -90 || latitude > 90) {
    return { message: "Latitude query param is required and must be valid." };
  }

  if (longitude === null || longitude < -180 || longitude > 180) {
    return { message: "Longitude query param is required and must be valid." };
  }

  return { value: { latitude, longitude } };
}

async function addSchool(req, res, next) {
  try {
    const validation = validateSchoolPayload(req.body);

    if (validation.message) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const { name, address, latitude, longitude } = validation.value;

    const [result] = await pool.execute(
      "INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)",
      [name, address, latitude, longitude]
    );

    console.log(`School added with id ${result.insertId}`);

    return res.status(201).json({
      success: true,
      message: "School added successfully.",
      data: {
        id: result.insertId,
      },
    });
  } catch (error) {
    return next(error);
  }
}

async function listSchools(req, res, next) {
  try {
    const validation = validateLocationQuery(req.query);

    if (validation.message) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const { latitude, longitude } = validation.value;
    const [schools] = await pool.execute(
      "SELECT id, name, address, latitude, longitude FROM schools"
    );

    const schoolsWithDistance = schools
      .map((school) => ({
        ...school,
        distance: Number(
          calculateDistance(
            latitude,
            longitude,
            Number(school.latitude),
            Number(school.longitude)
          ).toFixed(2)
        ),
      }))
      .sort((a, b) => a.distance - b.distance);

    return res.status(200).json({
      success: true,
      message: "Schools fetched successfully.",
      data: schoolsWithDistance,
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  addSchool,
  listSchools,
};
