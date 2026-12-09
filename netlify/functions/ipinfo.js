import { isIP } from 'node:net';
import axios from 'axios';

const { IPINFO_API_KEY } = process.env;

// https://ipinfo.io/
const IPINFO_API_ORIGIN = 'https://ipinfo.io';

export const handler = async (event) => {
  const isLocal = process.env.NETLIFY_DEV === 'true';
  const address = event.headers?.['x-nf-client-connection-ip'];

  if (!isLocal && !isIP(address ?? '')) {
    return {
      body: JSON.stringify({ message: 'Visitor IP is unavailable' }),
      statusCode: 503,
    };
  }

  const path = isLocal ? '/json' : `/${address}/json`;

  try {
    const { data } = await axios.get(`${IPINFO_API_ORIGIN}${path}`, {
      headers: {
        Authorization: `Bearer ${IPINFO_API_KEY}`,
      },
    });

    return {
      body: JSON.stringify(data),
      statusCode: 200,
    };
  } catch (error) {
    const statusCode = error.response?.status || 500;
    console.error(`IP info function failed with status ${statusCode}`);

    return {
      body: JSON.stringify({ message: error.message }),
      statusCode,
    };
  }
};
