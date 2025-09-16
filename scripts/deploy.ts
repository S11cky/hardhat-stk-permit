import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const initialSupply = ethers.parseUnits("1000", 18);

  const Token = await ethers.getContractFactory("SimpleToken");
  const token = await Token.deploy(initialSupply, deployer.address);
  await token.waitForDeployment();

  const address = await token.getAddress();
  console.log("SimpleToken deployed to:", address);

  console.log("Waiting for 3 confirmations...");
  await token.deploymentTransaction()?.wait(3);

  console.log("Verify args:", [initialSupply.toString(), deployer.address]);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
