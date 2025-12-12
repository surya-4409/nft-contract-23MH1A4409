const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("NftCollection", function () {
  let Nft, nft, owner, addr1, addr2, addrs;
  const NAME = "My NFT";
  const SYMBOL = "MNFT";
  const MAX_SUPPLY = 5;
  const BASE_URI = "https://example.com/metadata/";

  beforeEach(async function () {
    [owner, addr1, addr2, ...addrs] = await ethers.getSigners();
    Nft = await ethers.getContractFactory("NftCollection");
    nft = await Nft.deploy(NAME, SYMBOL, MAX_SUPPLY, BASE_URI);
    await nft.waitForDeployment(); // Ethers v6
  });

  it("has correct initial configuration", async function () {
    expect(await nft.name()).to.equal(NAME);
    expect(await nft.symbol()).to.equal(SYMBOL);
    expect(await nft.maxSupply()).to.equal(MAX_SUPPLY);
    expect(await nft.totalSupply()).to.equal(0);
  });

  it("owner can mint and balances/owners/totalSupply update", async function () {
    await expect(nft.safeMint(addr1.address, 1, "ipfs://Qm1"))
      .to.emit(nft, "Transfer")
      .withArgs(ethers.ZeroAddress, addr1.address, 1);

    expect(await nft.totalSupply()).to.equal(1);
    expect(await nft.balanceOf(addr1.address)).to.equal(1);
    expect(await nft.ownerOf(1)).to.equal(addr1.address);

    // tokenURI: for this contract, stored tokenURI is concatenated with base URI
    expect(await nft.tokenURI(1)).to.equal(BASE_URI + "ipfs://Qm1");
  });

  it("cannot mint to zero address", async function () {
    await expect(
      nft.safeMint(ethers.ZeroAddress, 2, "ipfs://x")
    ).to.be.revertedWith("mint to zero address");
  });

  it("cannot mint same tokenId twice", async function () {
    await nft.safeMint(addr1.address, 1, "ipfs://Qm1");
    await expect(
      nft.safeMint(addr2.address, 1, "ipfs://Qm1")
    ).to.be.revertedWith("tokenId already minted");
  });

  it("cannot mint beyond max supply", async function () {
    for (let i = 1; i <= MAX_SUPPLY; i++) {
      await nft.safeMint(owner.address, i, `ipfs://t${i}`);
    }

    expect(await nft.totalSupply()).to.equal(MAX_SUPPLY);

    await expect(
      nft.safeMint(owner.address, MAX_SUPPLY + 1, "ipfs://x")
    ).to.be.revertedWith("tokenId out of range");
  });

  it("only owner can mint", async function () {
    await expect(
      nft.connect(addr1).safeMint(addr1.address, 3, "ipfs://a")
    ).to.be.revertedWith("Ownable: caller is not the owner");
  });

  it("approvals allow transfer and events are emitted", async function () {
    await nft.safeMint(addr1.address, 1, "ipfs://Qm1");

    await expect(nft.connect(addr1).approve(addr2.address, 1))
      .to.emit(nft, "Approval")
      .withArgs(addr1.address, addr2.address, 1);

    await expect(
      nft.connect(addr2).transferFrom(addr1.address, addr2.address, 1)
    )
      .to.emit(nft, "Transfer")
      .withArgs(addr1.address, addr2.address, 1);

    expect(await nft.ownerOf(1)).to.equal(addr2.address);
  });

  it("operator approvals allow multiple transfers", async function () {
    await nft.safeMint(addr1.address, 1, "ipfs://1");
    await nft.safeMint(addr1.address, 2, "ipfs://2");

    await expect(
      nft.connect(addr1).setApprovalForAll(addr2.address, true)
    )
      .to.emit(nft, "ApprovalForAll")
      .withArgs(addr1.address, addr2.address, true);

    // operator (addr2) transfers token 1
    await nft.connect(addr2).transferFrom(addr1.address, addr2.address, 1);
    expect(await nft.ownerOf(1)).to.equal(addr2.address);
  });

  it("transfers of nonexistent tokens revert", async function () {
    await expect(
      nft.transferFrom(addr1.address, addr2.address, 999)
    ).to.be.revertedWith("ERC721: invalid token ID");
  });

  it("pause/unpause minting works", async function () {
    await nft.pauseMinting();
    await expect(nft.safeMint(addr1.address, 1, "ipfs://1")).to.be.revertedWith(
      "minting is paused"
    );
    await nft.unpauseMinting();
    await nft.safeMint(addr1.address, 1, "ipfs://1");
    expect(await nft.totalSupply()).to.equal(1);
  });

  it("burn updates owner, balances and totalSupply", async function () {
    await nft.safeMint(addr1.address, 1, "ipfs://1");
    expect(await nft.totalSupply()).to.equal(1);

    await nft.connect(addr1).burn(1);

    // OpenZeppelin 4.9 uses "ERC721: invalid token ID" for owner queries on burned/nonexistent
    await expect(nft.ownerOf(1)).to.be.revertedWith("ERC721: invalid token ID");

    expect(await nft.totalSupply()).to.equal(0);
  });

  it("tokenURI falls back to baseURI + tokenId when per-token URI empty", async function () {
    await nft.safeMint(addr1.address, 1, "");
    expect(await nft.tokenURI(1)).to.equal(BASE_URI + "1");
  });

  it("gas: mint + transfer remains reasonable", async function () {
    // use a valid tokenId inside max supply
    const tx1 = await nft.safeMint(owner.address, 5, "ipfs://g");
    const rc1 = await tx1.wait();
    const mintGas = rc1.gasUsed;

    const tx2 = await nft.transferFrom(owner.address, addr1.address, 5);
    const rc2 = await tx2.wait();
    const transferGas = rc2.gasUsed;

    expect(Number(mintGas)).to.be.lessThan(400000);
    expect(Number(transferGas)).to.be.lessThan(200000);
  });
});
