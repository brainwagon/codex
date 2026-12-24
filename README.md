# A Christmas Wish

Open [the standalone card](dist/A-Christmas-Wish.html) in a browser. This is the only file you need to keep or send. It works offline.

- Select **Sound off** to start the music. Select **Sound on** to silence the music and chime.
- Choose **Make a wish**. Follow the light from the fox to the tree.
- Choose **Back to card** and make another wish to see a different message. There are four.
- The pause button freezes the scene. Wishes still work and appear immediately. The card starts paused if your device requests reduced motion.

You can also use Tab to move between the controls and Space or Enter to activate one.

## Editing

Open [index.html](index.html) to use the editable version. Keep it beside `card.css`, `card.js` and the `assets` folder. There is no server or package installation step.

To change a greeting, edit the `messages` array in `card.js`. Each `\n` starts a new line. Short, two-line greetings fit the sky best. The `paintings` object locates the lights, chimney, lake, fox and star in each of the three illustrations. Its coordinates are in pixels measured from the top left of each original image.

To refresh the standalone file after editing, run `node pack.mjs` from this folder. The script embeds the pictures, sounds, styles and animation in `dist/A-Christmas-Wish.html`.

## Credits

The illustrations and gold lettering were made for this card with ImageGen. Sound generated the instrumental recording and bell. The page uses native HTML, CSS, Canvas and JavaScript.
