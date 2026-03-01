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
  console.log("===================== BEFORE SWAP ======================");
  const usdcBalBefore = await USDC.balanceOf(impersonatedSigner.address);
  const daiBalBefore = await DAI.balanceOf(impersonatedSigner.address);

  console.log("USDC before:\t", usdcBalBefore);
  console.log("DAI before:\t", daiBalBefore);


  // Swap
  const amountIn = ethers.parseUnits("1000", 6); // USDC to swap
  const amountOutMin= ethers.parseUnits("900", 18); // DAI to receive
  const path = [USDCAddress, DAIAddress];
  const to = impersonatedSigner.address;
  const deadline = Math.floor(Date.now() / 1000) + 60 * 10;

  const tx = await ROUTER.swapExactTokensForTokens(
    amountIn,
    amountOutMin,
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

  const usdcSpent = usdcBalAfter - usdcBalBefore;
  const daiDiff = daiBalAfter - daiBalBefore;
  
  console.log("USDC spent:\t", ethers.formatUnits(usdcSpent, 6));
  console.log("DAI Received:\t", ethers.formatUnits(daiDiff, 18));

  console.log("===================== END ======================");
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
