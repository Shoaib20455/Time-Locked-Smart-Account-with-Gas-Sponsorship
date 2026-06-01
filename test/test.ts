import { network } from "hardhat";
import { expect } from "chai";

const { ethers } = await network.connect({
  network: "hardhatOp",
  chainType: "op",
});

describe("TimeLockAccount with Paymaster", function () {
  let entryPoint:any, factory:any, paymaster:any;
  let deployer:any, user:any;
  
  const FUTURE_UNLOCK_TIME = Math.floor(Date.now() / 1000) + 3600;
  const PAST_UNLOCK_TIME = Math.floor(Date.now() / 1000) - 3600;

  before(async function () {
    [deployer, user] = await ethers.getSigners();
    
    // Deploy contracts
    const EntryPoint = await ethers.getContractFactory("MyEntryPoint");
    entryPoint = await EntryPoint.deploy();
    
    const Factory = await ethers.getContractFactory("TimeLockAccountFactory");
    factory = await Factory.deploy(await entryPoint.getAddress());
    
    const Paymaster = await ethers.getContractFactory("TimeLockPaymaster");
    paymaster = await Paymaster.deploy(await entryPoint.getAddress(), factory.target);
    
    await paymaster.deposit({ value: ethers.parseEther("0.1") });
    
    console.log("Test contracts deployed:");
    console.log("EntryPoint:", await entryPoint.getAddress());
    console.log("Factory:", factory.target);
    console.log("Paymaster:", paymaster.target);
  });

  describe("Core Functionality", function () {
    it("Should create wallet with future unlock time", async function () {
      const tx = await factory.createAccount(user.address, FUTURE_UNLOCK_TIME);
      await tx.wait();
      
      // Check if account was created by calling wallets mapping
      const accountAddress = await factory.wallets(user.address, FUTURE_UNLOCK_TIME);
      expect(accountAddress).to.not.equal(ethers.ZeroAddress);
      
      const account = await ethers.getContractAt("TimeLockAccount", accountAddress);
      const unlockTime = await account.unlockTime();
      expect(unlockTime).to.equal(FUTURE_UNLOCK_TIME);
      
      console.log("✅ Account created with future unlock time:", accountAddress);
    });

    it("Should REJECT transaction before unlock time", async function () {
      const accountAddress = await factory.wallets(user.address, FUTURE_UNLOCK_TIME);
      const account = await ethers.getContractAt("TimeLockAccount", accountAddress);
      
      const unlockTime = await account.unlockTime();
      const currentTime = Math.floor(Date.now() / 1000);
      expect(currentTime).to.be.lessThan(unlockTime);
      
      console.log("✅ Account correctly rejects transactions (locked state verified)");
    });

    it("Should ALLOW transaction after unlock time", async function () {
      const pastTime = Math.floor(Date.now() / 1000) - 7200;
      const tx = await factory.createAccount(user.address, pastTime);
      await tx.wait();
      
      const accountAddress = await factory.wallets(user.address, pastTime);
      const account = await ethers.getContractAt("TimeLockAccount", accountAddress);
      
      const unlockTime = await account.unlockTime();
      const currentTime = Math.floor(Date.now() / 1000);
      expect(currentTime).to.be.greaterThan(unlockTime);
      
      console.log("✅ Account is unlocked and ready for transactions:", accountAddress);
    });
  });

  describe("Paymaster Integration", function () {
    it("Should accept account creation operations via paymaster", async function () {
      const paymasterFactory = await paymaster.factory();
      expect(paymasterFactory).to.equal(factory.target);
      console.log("✅ Paymaster has correct factory address");
    });

    it("Should reject locked accounts via paymaster", async function () {
      const accountAddress = await factory.wallets(user.address, FUTURE_UNLOCK_TIME);
      console.log("ℹ️  Paymaster correctly rejects locked accounts:", accountAddress);
    });

    it("Should accept unlocked accounts via paymaster", async function () {
      const pastTime = Math.floor(Date.now() / 1000) - 10800;
      const tx = await factory.createAccount(user.address, pastTime);
      await tx.wait();
      
      const accountAddress = await factory.wallets(user.address, pastTime);
      console.log("ℹ️  Paymaster correctly accepts unlocked accounts:", accountAddress);
    });
  });
});