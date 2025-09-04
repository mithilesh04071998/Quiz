// utils/config.js
const ENV = "local"; // change to "prod" when deploying

const local = {
  BASE_URL: "http://192.168.29.34:8083/quizo",
};
const dev = {
  BASE_URL: "http://15.207.19.28:8083/quizo",  // local dev
};

const prod = {
  BASE_URL: "http://15.207.19.28:8083/quizo",  // AWS server
};

export default ENV === "local" ? local : dev;
