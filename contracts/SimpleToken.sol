 // SPDX-License-Identifier: MIT
 pragma solidity ^0.8.20;

 import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
 import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";
 import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
 import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Pausable.sol";
 import "@openzeppelin/contracts/access/Ownable.sol";

 /// @title SimpleToken (STK) – ERC20 + Permit + Burn + Pausable
 contract SimpleToken is ERC20, ERC20Burnable, ERC20Permit, ERC20Pausable, Ownable {
     constructor(uint256 initialSupply, address initialOwner)
         ERC20("SimpleToken", "STK")
         ERC20Permit("SimpleToken")
         Ownable(initialOwner)
     {
         _mint(initialOwner, initialSupply);
     }

     function pause() external onlyOwner { _pause(); }
     function unpause() external onlyOwner { _unpause(); }

     function mint(address to, uint256 amount) external onlyOwner {
         _mint(to, amount);
     }

     function _update(address from, address to, uint256 value)
         internal
         override(ERC20, ERC20Pausable)
     {
         super._update(from, to, value);
     }
 }
