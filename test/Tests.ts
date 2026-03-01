// import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
// import { expect } from "chai";
// import { parseEther } from "ethers";
// import hre, { ethers } from "hardhat";

// describe("All Tests", function () {
//   // Fixture
//   async function deployContracts() {
//     const [owner, otherAccount, account3, account4] =
//       await hre.ethers.getSigners();

//     const MyERC20 = await hre.ethers.getContractFactory("MyERC20");
//     const SaveToken = await hre.ethers.getContractFactory("SaveToken");
//     const SchoolManagementSystem = await hre.ethers.getContractFactory(
//       "SchoolManagementSystem",
//     );
//     const PropertyManagementSystem = await hre.ethers.getContractFactory(
//       "PropertyManagement",
//     );
//     const MultiSigWallet = await ethers.getContractFactory("MultiSigWallet");

//     const NAME = "My Token";
//     const SYMBOL = "MTK";
//     const DECIMALS = 18;
//     const TOTAL_SUPPLY = 100000000000000000000000000n;
//     const APPROVAL_COUNT = 2;

//     // Deployment
//     const token = await MyERC20.connect(owner).deploy(
//       NAME,
//       SYMBOL,
//       DECIMALS,
//       TOTAL_SUPPLY,
//     );
//     const saveTokenContract = await SaveToken.connect(owner).deploy(
//       await token.getAddress(),
//     );
//     const schoolContract = await SchoolManagementSystem.connect(owner).deploy(
//       await token.getAddress(),
//     );
//     const propertyContract = await PropertyManagementSystem.connect(
//       owner,
//     ).deploy(await token.getAddress());
//     const multiSigContract = await MultiSigWallet.deploy(
//       owner.address,
//       otherAccount.address,
//       account3.address,
//       APPROVAL_COUNT
//     );

//     return {
//       token,
//       saveTokenContract,
//       schoolContract,
//       propertyContract,
//       multiSigContract,
//       owner,
//       otherAccount,
//       account3,
//       account4,
//       NAME,
//       SYMBOL,
//       DECIMALS,
//       TOTAL_SUPPLY,
//     };
//   }

//   //=============
//   // Test Suites
//   //=============

//   describe("MyERC20", function () {
//     it("Should have constructor details set", async function () {
//       const { NAME, SYMBOL, DECIMALS, TOTAL_SUPPLY, token } = await loadFixture(
//         deployContracts,
//       );

//       expect(await token.name()).to.equals(NAME);
//       expect(await token.symbol()).to.equals(SYMBOL);
//       expect(await token.totalSupply()).to.equals(TOTAL_SUPPLY);
//       expect(await token.decimals()).to.equals(DECIMALS);

//       expect(await token.balanceOf(await token.getAddress())).to.equals(
//         TOTAL_SUPPLY,
//       );
//     });

//     it("Should allow Users to Buy Tokens", async function () {
//       const { owner, token } = await loadFixture(deployContracts);

//       const purchaseEthAmount = ethers.parseEther("1");
//       await token.connect(owner).buyToken({ value: purchaseEthAmount });

//       expect(await token.balanceOf(await owner.getAddress())).to.equals(
//         await token.getTokenQuantityForEth(purchaseEthAmount),
//       );
//     });

//     it("Should allow owner withdraw ETH funds in contract", async function () {
//       // User Buy Token
//       const { owner, otherAccount, token } = await loadFixture(deployContracts);

//       const purchaseEthAmount = ethers.parseEther("1");
//       await token.connect(otherAccount).buyToken({ value: purchaseEthAmount });

//       expect(await token.balanceOf(await otherAccount.getAddress())).to.equals(
//         await token.getTokenQuantityForEth(purchaseEthAmount),
//       );

//       // Check ETH balance of contract
//       expect(
//         await hre.ethers.provider.getBalance(await token.getAddress()),
//       ).to.equals(purchaseEthAmount);

//       // Owner withdraws
//       const ownerBalanceBeforeWithdrawal = await hre.ethers.provider.getBalance(
//         owner.address,
//       );
//       await token.connect(owner).withdraw();
//       const ownerBalanceAfterWithdrawal = await hre.ethers.provider.getBalance(
//         owner.address,
//       );
//       expect(ownerBalanceAfterWithdrawal).to.be.greaterThan(
//         ownerBalanceBeforeWithdrawal,
//       );
//     });

//     it("Should revert when an unauthorized account tries to withdraw", async function () {
//       const { otherAccount, token } = await loadFixture(deployContracts);
//       await expect(token.connect(otherAccount).withdraw()).to.be.revertedWith(
//         "Only Owner can call this function",
//       );
//     });

//     it("Should revert when transferFrom is called with Insufficient Allowance from spender", async function () {
//       const { saveTokenContract, owner, otherAccount, token } =
//         await loadFixture(deployContracts);
//       await expect(
//         token
//           .connect(owner)
//           .transferFrom(
//             await saveTokenContract.getAddress(),
//             otherAccount.address,
//             1n,
//           ),
//       ).to.be.revertedWithCustomError(token, "MyERC20__InsufficientAllowance");
//     });
//   });
// });
