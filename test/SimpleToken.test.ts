import { expect } from "chai";
import { ethers } from "hardhat";

describe("SimpleToken", function () {
  it("deploy + initial supply to owner", async function () {
    const [owner] = await ethers.getSigners();
    const initialSupply = ethers.parseUnits("1000", 18);

    const Token = await ethers.getContractFactory("SimpleToken");
    const token = await Token.deploy(initialSupply, owner.address);
    await token.waitForDeployment();

    const bal = await token.balanceOf(owner.address);
    expect(bal).to.equal(initialSupply);
  });

  it("transfer works and can be paused", async function () {
    const [owner, user] = await ethers.getSigners();
    const initialSupply = ethers.parseUnits("1000", 18);

    const Token = await ethers.getContractFactory("SimpleToken");
    const token = await Token.deploy(initialSupply, owner.address);
    await token.waitForDeployment();

    await expect(token.transfer(user.address, ethers.parseUnits("10", 18)))
      .to.emit(token, "Transfer");

    await token.pause();
    await expect(token.transfer(user.address, 1n)).to.be.reverted;

    await token.unpause();
    await expect(token.transfer(user.address, 1n)).to.emit(token, "Transfer");
  });

  it("permit signature allows gasless approve (EIP-2612)", async function () {
    const [owner, spender] = await ethers.getSigners();
    const initialSupply = ethers.parseUnits("1000", 18);
    const Token = await ethers.getContractFactory("SimpleToken");
    const token = await Token.deploy(initialSupply, owner.address);
    await token.waitForDeployment();

    const value = ethers.parseUnits("5", 18);
    const deadline = Math.floor(Date.now() / 1000) + 3600; // +1h

    const name = "SimpleToken";
    const version = "1";
    const chainId = (await owner.provider!.getNetwork()).chainId;
    const verifyingContract = await token.getAddress();

    const domain = { name, version, chainId, verifyingContract } as const;

    const types = {
      Permit: [
        { name: "owner", type: "address" },
        { name: "spender", type: "address" },
        { name: "value", type: "uint256" },
        { name: "nonce", type: "uint256" },
        { name: "deadline", type: "uint256" }
      ]
    } as const;

    const nonce = await token.nonces(owner.address);

    const message = {
      owner: owner.address,
      spender: spender.address,
      value,
      nonce,
      deadline
    } as const;

    const signature = await owner.signTypedData(domain, types, message);
    const { v, r, s } = ethers.Signature.from(signature);

    await token.permit(owner.address, spender.address, value, deadline, v, r, s);

    expect(await token.allowance(owner.address, spender.address)).to.equal(value);
  });
});
