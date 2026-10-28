   let gameOver = false;
   let userscore=0;
   let compuscore= 0;
   
   // select all html element with class choic and store them in choices variable
   const choices= document.querySelectorAll(".choice");
   const msg = document.querySelector("#msg-container");

   // select html element with id user-score and computer-score and store them in userscorepara and computerscorepara variable
   const userscorepara = document.querySelector("#user-score");
   const compuscorepara = document.querySelector("#computer-score");

   // fuction to draw the game
   const drawgame = () => {
      // dispaly message to console
      console.log("game was draw");
      msg.innerHTML ="game was draw ! play again";
      msg.style.backgroundColor = "orange";
         
   }
   // userwin will be either true or false 
   const showwinner = (userwin) => {
      if (userwin)
      {
         // increment user score by 1
         userscore++;
         // update user score on webpage
         userscorepara.innerText = userscore;
         console.log("user won");
         msg.innerHTML ="you win";
         msg.style.backgroundColor = "green";
      }
      else
      {
         compuscore++;
         compuscorepara.innerText = compuscore;
         console.log("computer won");
         msg.innerHTML ="you lose";
         msg.style.backgroundColor = "red";
      }

      if (userscore === 5 || compuscore === 5) {
      
      if (userscore === 5) 
      {
         gameOver = true;
         msg.innerHTML = "Game Over! You are the ultimate Winner! ";
         msg.style.backgroundColor = "blue";
      } 
      else
      {
         msg.innerHTML = "Game Over! Computer Wins the Game! ";
         msg.style.backgroundColor = "black";
         msg.style.color = "white";
      }
      
      document.querySelector(".choices").style.pointerEvents = "none";
      }

      }
   
      // function to generate computer choice
   const generatecompchoice = () => {
      const option= ["rock", "paper", "scissor"];
      // generate random between 0 and 2
      // multiply by 3 to get random no between 0 to 3
      // use math.floor to round down no to nearest integer
      const index = Math.floor(Math.random() * 3);
      return option[index];
   }

   // function that takes user choice and start the game
   const playgame = (userchoice) => {
        if (gameOver) return;

      console.log("user choice = ", userchoice);
      // generate computer choice by calling another function
      const compchoice = generatecompchoice();
      console.log("computer choice = ", compchoice);

      if(userchoice === compchoice)
      {
         drawgame();
      }
      else
      {
         let userwin = true;
         if(userchoice === "rock")
         {
         userwin= (compchoice === "scissor");  
         }
         else if (userchoice === "paper")
         {
         userwin = (compchoice === "rock"); 
         }
         else if (userchoice === "scissor") 
         {
         userwin = (compchoice === "paper");
         }
         showwinner(userwin);
      }
   };  

   const resetgame = () => {
      userscore = 0;
      compuscore = 0;
      
      gameOver = false;
      userscorepara.innerText = 0;
      compuscorepara.innerText = 0;
      
      msg.innerHTML = "Play your move";
      msg.style.backgroundColor = "#081b31"; 
      
      document.querySelector(".choices").style.pointerEvents = "auto";
   }

   choices.forEach((choice) => {
      choice.addEventListener("click", () => {
      const userchoice= choice.getAttribute("id");
      playgame(userchoice);
      });
      });   

   document.querySelector("#reset-btn").addEventListener("click", resetgame);
