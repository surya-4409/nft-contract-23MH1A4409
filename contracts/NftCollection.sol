// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/// Simple, safe ERC-721 NFT collection with owner-only minting, per-token URIs,
/// maxSupply, pause/unpause for minting, and clear revert messages.
///
/// Uses OpenZeppelin ERC721 and supporting contracts to ensure standard behavior.

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract NftCollection is ERC721, ERC721URIStorage, Ownable {
    uint256 public immutable maxSupply;
    uint256 public totalSupply;
    string private _baseTokenURI;
    bool public mintPaused;

    /// Events for pause/unpause
    event MintPaused(address indexed account);
    event MintUnpaused(address indexed account);

    constructor(
        string memory name_,
        string memory symbol_,
        uint256 maxSupply_,
        string memory baseURI_
    ) ERC721(name_, symbol_) {
        require(maxSupply_ > 0, "maxSupply must be > 0");
        maxSupply = maxSupply_;
        _baseTokenURI = baseURI_;
        mintPaused = false;
    }

    /// Admin-only: pause minting (does not pause transfers)
    function pauseMinting() external onlyOwner {
        mintPaused = true;
        emit MintPaused(msg.sender);
    }

    /// Admin-only: unpause minting
    function unpauseMinting() external onlyOwner {
        mintPaused = false;
        emit MintUnpaused(msg.sender);
    }

    /// Mint new NFT to `to`
    function safeMint(address to, uint256 tokenId, string calldata tokenUri) external onlyOwner {
        require(!mintPaused, "minting is paused");
        require(to != address(0), "mint to zero address");
        require(tokenId >= 1 && tokenId <= maxSupply, "tokenId out of range");
        require(!_exists(tokenId), "tokenId already minted");
        require(totalSupply + 1 <= maxSupply, "max supply exceeded");

        totalSupply += 1;

        _safeMint(to, tokenId);
        _setTokenURI(tokenId, tokenUri);
    }

    /// Update base URI (owner-only)
    function setBaseURI(string calldata newBase) external onlyOwner {
        _baseTokenURI = newBase;
    }

    /// tokenURI logic
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        require(_exists(tokenId), "URI query for nonexistent token");

        string memory storedURI = ERC721URIStorage.tokenURI(tokenId);
        if (bytes(storedURI).length > 0) {
            return storedURI;
        }

        string memory base = _baseURI();
        return bytes(base).length > 0
            ? string(abi.encodePacked(base, _toString(tokenId)))
            : "";
    }

    /// Burn NFT
    function _burn(uint256 tokenId)
        internal
        override(ERC721, ERC721URIStorage)
    {
        if (_exists(tokenId)) {
            totalSupply -= 1;
        }
        super._burn(tokenId);
    }

    /// Public burn for owner or approved
    function burn(uint256 tokenId) external {
        require(_exists(tokenId), "nonexistent token");
        address owner = ownerOf(tokenId);

        require(
            msg.sender == owner ||
                getApproved(tokenId) == msg.sender ||
                isApprovedForAll(owner, msg.sender),
            "not owner nor approved"
        );
        _burn(tokenId);
    }

    /// Base URI
    function _baseURI() internal view override returns (string memory) {
        return _baseTokenURI;
    }

    /// ❗ Correct override for multiple inheritance
    function supportsInterface(bytes4 interfaceId)
        public
        view
        virtual
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    /// Utility: convert uint to string
    function _toString(uint256 value) internal pure returns (string memory) {
        if (value == 0) return "0";

        uint256 temp = value;
        uint256 digits;
        while (temp != 0) {
            digits++;
            temp /= 10;
        }
        bytes memory buffer = new bytes(digits);
        uint256 index = digits - 1;

        temp = value;
        while (temp != 0) {
            buffer[index--] = bytes1(uint8(48 + (temp % 10)));
            temp /= 10;
        }

        return string(buffer);
    }
}
