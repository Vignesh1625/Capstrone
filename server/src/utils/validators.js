export function validateUserProfile(data) {
  const errors = [];
  if (!data.name || data.name.length < 2) errors.push("Name is required and must be at least 2 characters.");
  if (!data.email || !/^\S+@\S+\.\S+$/.test(data.email)) errors.push("Valid email is required.");
  if (typeof data.age !== "number" || data.age < 0 || data.age > 150) errors.push("Age must be between 0 and 150.");
  if (!["male", "female", "other"].includes(data.gender)) errors.push("Gender must be 'male', 'female', or 'other'.");
  if (typeof data.height !== "number" || data.height <= 0) errors.push("Height must be positive.");
  if (typeof data.weight !== "number" || data.weight <= 0) errors.push("Weight must be positive.");
  return errors;
}

export function validateMedicalLog(data) {
  const errors = [];
  const activityTypes = [
    "Running", "Walking", "Cycling", "Gym Workout", "Swimming", "Other"
  ];
  if (!activityTypes.includes(data.activityType)) errors.push("Invalid activity type.");
  if (typeof data.duration !== "number" || data.duration <= 0 || data.duration > 1440) errors.push("Duration must be between 1 and 1440 minutes.");
  if (data.distance && (typeof data.distance !== "number" || data.distance < 0 || data.distance > 100)) errors.push("Distance must be between 0 and 100 km.");
  if (!["Low", "Medium", "High"].includes(data.intensity)) errors.push("Intensity must be 'Low', 'Medium', or 'High'.");
  if (typeof data.caloriesBurned !== "number" || data.caloriesBurned < 0) errors.push("Calories burned must be non-negative.");
  return errors;
}

export function validateRecommendationLinks(links) {
  const errors = [];
  const urlRegex = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/;
  links.forEach((link, index) => {
    if (!urlRegex.test(link)) {
      errors.push(`Invalid URL at index ${index}: ${link}`);
    }
  });
  return errors;
}

export function validateSharedData(sharedData) {
  const errors = [];
  const validTypes = ["vitalSigns", "medicalLogs", "recommendations"];
  sharedData.forEach((type, index) => {
    if (!validTypes.includes(type)) {
      errors.push(`Invalid shared data type at index ${index}: ${type}`);
    }
  });
  return errors;
}