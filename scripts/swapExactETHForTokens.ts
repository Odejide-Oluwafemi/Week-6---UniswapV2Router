const helpers = require("@nomicfoundation/hardhat-network-helpers");
import { ethers } from "hardhat";

const main = async() => {
  // Setup
  const USDCAddress = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
  const WETHAddress = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";
  const UNIRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
  const USDCHolder = "0xf584f8728b874a6a5c7a8d4d387c9aae9172d621";

  await helpers.impersonateAccount(USDCHolder);
  const signer = await ethers.getSigner(USDCHolder);

  const USDC = await ethers.getContractAt(
    "IERC20",
    USDCAddress,
    signer
  );

  const ROUTER = await ethers.getContractAt(
    "IUniswapV2Router",
    UNIRouter,
    signer
  );

  // Logging Before
  const ethBefore = await ethers.provider.getBalance(signer.address);
  const usdcBefore = await USDC.balanceOf(signer.address);
  
  console.log("\n");
  console.log("ETH balance Before:\t", ethers.formatEther(ethBefore));
  console.log("USDC balance Before:\t", ethers.formatUnits(usdcBefore, 6));
  
  // Tx
  const ethSent = ethers.parseEther("1");

  const amountOutMin = ethers.parseUnits("1800", 6);
  const path = [WETHAddress, USDCAddress];
  const to = signer.address;
  const deadline = Math.floor(Date.now() / 1000) + 60 * 10;

  const tx = await ROUTER.swapExactETHForTokens(
    amountOutMin,
    path,
    to,
    deadline,
    {
      value: ethSent
    }
  );

  await tx.wait();

  // Logging After
  const ethAfter = await ethers.provider.getBalance(signer.address);
  const usdcAfter = await USDC.balanceOf(signer.address);

  console.log("\n");
  console.log("ETH balance After:\t", ethers.formatEther(ethAfter));
  console.log("USDC balance After:\t", ethers.formatUnits(usdcAfter, 6));

  console.log("\n");
  console.log("Minimum Tokens expected:\t", ethers.formatUnits(amountOutMin, 6));

  const ethDiff = ethAfter - ethBefore;
  const usdcDiff = usdcAfter - usdcBefore;

  console.log("\n");
  console.log("ETH spent:\t\t", ethers.formatEther(ethDiff));
  console.log("USDC received:\t\t", ethers.formatUnits(usdcDiff, 6));
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});