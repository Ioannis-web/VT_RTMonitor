const OLD_ENV = process.env;

describe("supabaseClient", () => {
  beforeEach(() => {
    jest.resetModules();
    process.env = { ...OLD_ENV };
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  test("throws when both env vars are missing", () => {
    delete process.env.REACT_APP_SUPABASE_URL;
    delete process.env.REACT_APP_SUPABASE_ANON_KEY;

    expect(() => require("./supabaseClient")).toThrow(
      /Missing REACT_APP_SUPABASE_URL or REACT_APP_SUPABASE_ANON_KEY/
    );
  });

  test("throws when only the anon key is missing", () => {
    process.env.REACT_APP_SUPABASE_URL = "https://example.supabase.co";
    delete process.env.REACT_APP_SUPABASE_ANON_KEY;

    expect(() => require("./supabaseClient")).toThrow(
      /Missing REACT_APP_SUPABASE_URL or REACT_APP_SUPABASE_ANON_KEY/
    );
  });

  test("creates and exports a client when both env vars are present", () => {
    process.env.REACT_APP_SUPABASE_URL = "https://example.supabase.co";
    process.env.REACT_APP_SUPABASE_ANON_KEY = "anon-key";

    const fakeClient = { from: jest.fn() };
    const createClient = jest.fn(() => fakeClient);
    jest.doMock("@supabase/supabase-js", () => ({ createClient }));

    const { supabase } = require("./supabaseClient");

    expect(createClient).toHaveBeenCalledTimes(1);
    expect(createClient).toHaveBeenCalledWith(
      "https://example.supabase.co",
      "anon-key"
    );
    expect(supabase).toBe(fakeClient);
  });
});
