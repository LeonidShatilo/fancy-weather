import axios from 'axios';

const { OPENCAGEDATA_API_KEY } = process.env;

// https://opencagedata.com/
const OPENCAGEDATA_API_ROUTE = 'https://api.opencagedata.com/geocode/v1/json';

export const handler = async (event) => {
  const { q, language } = event.queryStringParameters;

  try {
    const { data } = await axios.get(OPENCAGEDATA_API_ROUTE, {
      params: {
        key: OPENCAGEDATA_API_KEY,
        language,
        q,
      },
    });

    return {
      body: JSON.stringify(data),
      statusCode: 200,
    };
  } catch (error) {
    const statusCode = error.response?.status || 500;
    console.error(`Geocode function failed with status ${statusCode}`);

    return {
      body: JSON.stringify({ message: error.message }),
      statusCode,
    };
  }
};
