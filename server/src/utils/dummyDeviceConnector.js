import axios from 'axios';

export async function fetchDeviceData(type, userId) {
  try {
    const response = await axios.get(`http://localhost:4000/api/device/${userId}`, {
      headers: { Authorization: 'Bearer dummy-token' },
    });
    return response.data[type] || {};
  } catch (error) {
    throw new Error(`Failed to fetch ${type} data: ${error.message}`);
  }
}