const helpers = require("@nomicfoundation/hardhat-network-helpers");
import { ethers } from "hardhat";

const main = async() => {
  // Setup
  const USDCAddress = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
  const WETHAddress = "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2";
  const UNIRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
  const USDCHolder = "0xf584f8728b874a6a5c7a8d4d387c9aae9172d621";

  await helpers.impersonateAccount(USDCHolder);
  const impersonatedSigner = await ethers.getSigner(USDCHolder);

  const USDCContract = await ethers.getContractAt(
    "IERC20",
    USDCAddress,
    impersonatedSigner
  );

  const RouterContract = await ethers.getContractAt(
    "IUniswapV2Router",
    UNIRouter,
    impersonatedSigner
  );

  // Logging Before
  console.log("\n");
  const usdcBefore = await USDCContract.balanceOf(impersonatedSigner.address);
  const ethBefore = await ethers.provider.getBalance(impersonatedSigner.address);

  console.log("USDC Before:\t\t", ethers.formatUnits(usdcBefore, 6));
  console.log("ETH balance Before:\t", ethers.formatEther(ethBefore));
  
  // Transaction
  const amountOut = ethers.parseEther("1"); // Expected 1 ETH
  const amountInMax = ethers.parseUnits("2100", 6); // Maximum USDC to spend
  const path = [USDCAddress, WETHAddress]
  const to = impersonatedSigner.address;
  const deadline = Math.floor(Date.now() / 1000) + 60 * 10;
  
  await USDCContract.approve(RouterContract, amountInMax);

  const tx = await RouterContract.swapTokensForExactETH(
    amountOut,
    amountInMax,
    path,
    to,
    deadline
  );

  await tx.wait();

  // Logging the Output
  const usdcAfter = await USDCContract.balanceOf(impersonatedSigner.address);
  const ethAfter = await ethers.provider.getBalance(impersonatedSigner.address);
  
  console.log("\n");
  console.log("USDC After:\t\t", ethers.formatUnits(usdcAfter, 6));
  console.log("ETH balance After:\t", ethers.formatEther(ethAfter));

  const ethDiff = ethAfter - ethBefore;
  const usdcDiff = usdcAfter - usdcBefore;

  console.log("\n");
  console.log("USDC spent:\t", ethers.formatUnits(usdcDiff, 6));
  console.log("ETH received:\t", ethers.formatEther(ethDiff));

  console.log("===================== END ======================");
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});