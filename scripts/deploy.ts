import { network } from "hardhat";

const { ethers } = await network.connect({
  network: "hardhatOp",
  chainType: "op",
});

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying from:", deployer.address);
  console.log("Deployer balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH");

  // Deploy EntryPoint
  console.log("\n1. Deploying EntryPoint...");
  const EntryPoint = await ethers.getContractFactory("MyEntryPoint"); 
  const entryPoint = await EntryPoint.deploy();
  await entryPoint.waitForDeployment();
  const entryPointAddress = await entryPoint.getAddress();
  console.log("✅ EntryPoint:", entryPointAddress);

  // Deploy Factory
  console.log("\n2. Deploying TimeLockAccountFactory...");
  const Factory = await ethers.getContractFactory("TimeLockAccountFactory");
  const factory = await Factory.deploy(entryPointAddress);
  await factory.waitForDeployment();
  const factoryAddress = factory.target;
  console.log("✅ Factory:", factoryAddress);

  // Deploy Paymaster
  console.log("\n3. Deploying TimeLockPaymaster...");
  const Paymaster = await ethers.getContractFactory("TimeLockPaymaster");
  const paymaster = await Paymaster.deploy(entryPointAddress, factoryAddress);
  await paymaster.waitForDeployment();
  const paymasterAddress = paymaster.target;
  console.log("✅ Paymaster:", paymasterAddress);

  // Get the deployed paymaster contract with proper typing
  const paymasterContract = await ethers.getContractAt("TimeLockPaymaster", paymasterAddress);

  // Fund the paymaster with 0.1 ETH
  console.log("\n4. Funding paymaster with 0.1 ETH...");
  const fundTx = await paymasterContract.deposit({
    value: ethers.parseEther("0.1")
  });
  await fundTx.wait();
  console.log("✅ Paymaster funded with 0.1 ETH");

  // Verify paymaster deposit
  const paymasterDeposit = await paymasterContract.getDeposit();
  console.log("📊 Paymaster deposit in EntryPoint:", ethers.formatEther(paymasterDeposit), "ETH");

  console.log("\n🎉 Deployment Complete!");
  console.log("=======================");
  console.log("EntryPoint:", entryPointAddress);
  console.log("Factory:", factoryAddress);
  console.log("Paymaster:", paymasterAddress);

  return {
    entryPoint: entryPointAddress,
    factory: factoryAddress,
    paymaster: paymasterAddress
  };
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });