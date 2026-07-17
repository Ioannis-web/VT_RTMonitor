const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("reportWebVitals", () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test("does nothing and does not throw when called without a callback", () => {
    const reportWebVitals = require("./reportWebVitals").default;
    expect(() => reportWebVitals()).not.toThrow();
  });

  test("does nothing when the argument is not a function", () => {
    const handlers = {
      getCLS: jest.fn(),
      getFID: jest.fn(),
      getFCP: jest.fn(),
      getLCP: jest.fn(),
      getTTFB: jest.fn(),
    };
    jest.doMock("web-vitals", () => handlers);

    const reportWebVitals = require("./reportWebVitals").default;
    reportWebVitals("not-a-function");

    return flushPromises().then(() => {
      Object.values(handlers).forEach((handler) =>
        expect(handler).not.toHaveBeenCalled()
      );
    });
  });

  test("registers every web-vital metric handler with the callback", async () => {
    const handlers = {
      getCLS: jest.fn(),
      getFID: jest.fn(),
      getFCP: jest.fn(),
      getLCP: jest.fn(),
      getTTFB: jest.fn(),
    };
    jest.doMock("web-vitals", () => handlers);

    const reportWebVitals = require("./reportWebVitals").default;
    const onPerfEntry = () => {};
    reportWebVitals(onPerfEntry);

    await flushPromises();

    Object.values(handlers).forEach((handler) => {
      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler).toHaveBeenCalledWith(onPerfEntry);
    });
  });
});
