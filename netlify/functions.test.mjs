import assert from 'node:assert/strict';
import { before, describe, test } from 'node:test';
import axios from 'axios';

const endpoints = [
  ['geocode', 'Geocode', 'OPENCAGEDATA_API_KEY'],
  ['image', 'Image', 'UNSPLASH_API_KEY'],
  ['ipinfo', 'IP info', 'IPINFO_API_KEY'],
  ['weather', 'Weather', 'OPENWEATHERMAP_API_KEY'],
];
const event = { queryStringParameters: {} };
const fixtureKey = 'fixture-not-a-secret';

describe('Netlify Functions', () => {
  for (const [name, label, keyName] of endpoints) {
    describe(name, () => {
      let handler;

      before(async () => {
        process.env[keyName] = fixtureKey;
        ({ handler } = await import(`./functions/${name}.js`));
      });

      test('returns the provider response', async (context) => {
        const data = { source: name };
        context.mock.method(axios, 'get', async () => ({ data }));

        assert.deepEqual(await handler(event), {
          body: JSON.stringify(data),
          statusCode: 200,
        });
      });

      for (const [scenario, response, statusCode] of [
        ['a provider error', { status: 401 }, 401],
        ['a network error', undefined, 500],
      ]) {
        test(`keeps request details out of the log for ${scenario}`, async (context) => {
          const message = 'Provider request failed';
          const error = Object.assign(new Error(message), {
            config: { params: { key: fixtureKey } },
            response,
          });
          context.mock.method(axios, 'get', async () => {
            throw error;
          });
          const log = context.mock.method(console, 'error', () => {});

          assert.deepEqual(await handler(event), {
            body: JSON.stringify({ message }),
            statusCode,
          });
          assert.deepEqual(
            log.mock.calls.map(({ arguments: args }) => args),
            [[`${label} function failed with status ${statusCode}`]]
          );
        });
      }
    });
  }
});
