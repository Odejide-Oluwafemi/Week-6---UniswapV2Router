const helpers = require("@nomicfoundation/hardhat-network-helpers");
import { ethers } from "hardhat";

const main = async () => {
  const USDCAddress = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
  const DAIAddress = "0x6B175474E89094C44Da98b954EedeAC495271d0F";
  const UNIRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
  const USDCHolder = "0xf584f8728b874a6a5c7a8d4d387c9aae9172d621";

  await helpers.impersonateAccount(USDCHolder);
  const impersonatedSigner = await ethers.getSigner(USDCHolder);

  const amountUSDC = ethers.parseUnits("10000", 6);
  const amountDAI = ethers.parseUnits("10000", 18);

  const USDC = await ethers.getContractAt(
    "IERC20",
    USDCAddress,
    impersonatedSigner,
  );
  const DAI = await ethers.getContractAt(
    "IERC20",
    DAIAddress,
    impersonatedSigner,
  );
  const ROUTER = await ethers.getContractAt(
    "IUniswapV2Router",
    UNIRouter,
    impersonatedSigner,
  );

  // Approval
  await USDC.approve(UNIRouter, amountUSDC);
  await DAI.approve(UNIRouter, amountDAI);

  // Before Swap
  const amountInMax = ethers.parseUnits("1000", 18); // Maximum DAI to spend on swap
  const amountOut = ethers.parseUnits("900", 6); // expected USDC
  const path = [DAIAddress, USDCAddress];
  const to = impersonatedSigner.address;
  const deadline = Math.floor(Date.now() / 1000) + 60 * 10;

  console.log("Expected USDC to receive:\t", ethers.formatUnits(amountOut, 6), "\n");
  console.log("Maximum DAI to spend:\t", ethers.formatUnits(amountInMax, 18));
  
  console.log("===================== BEFORE SWAP ======================");
  const usdcBalBefore = await USDC.balanceOf(impersonatedSigner.address);
  const daiBalBefore = await DAI.balanceOf(impersonatedSigner.address);

  console.log("USDC before:\t", usdcBalBefore);
  console.log("DAI before:\t", daiBalBefore);


  // Swap DAI -> (1000) USDC
  const tx = await ROUTER.swapTokensForExactTokens(
    amountOut,
    amountInMax,
    path,
    to,
    deadline
  );

  await tx.wait();

  // After Swap
  console.log("===================== AFTER SWAP ======================");
  const usdcBalAfter = await USDC.balanceOf(impersonatedSigner.address);
  const daiBalAfter = await DAI.balanceOf(impersonatedSigner.address);

  console.log("USDC After:\t", usdcBalAfter);
  console.log("DAI After:\t", daiBalAfter);

  const usdcDiff = usdcBalAfter - usdcBalBefore;
  const daiDiff = daiBalAfter - daiBalBefore;
  
  console.log("\n");
  console.log("USDC received:\t", ethers.formatUnits(usdcDiff, 6));
  console.log("DAI spent:\t", ethers.formatUnits(daiDiff, 18));

  console.log("===================== END ======================");
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
