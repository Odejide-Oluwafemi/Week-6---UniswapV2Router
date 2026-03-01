import type { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

require("dotenv").config();

const { MAINNET_RPC_URL } = process.env;

const config: HardhatUserConfig = {
  solidity: "0.8.28",

  networks: {
    hardhat: {
      forking: {
        url: `${MAINNET_RPC_URL}`,
      },
      gasPrice: "auto",
      initialBaseFeePerGas: 0,
    },
  },
};

export default config;
