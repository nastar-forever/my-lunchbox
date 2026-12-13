# My Lunchbox

In the middle of a school lunch break, nastavial is looking at his lunchbox, zoning out while the cafetaria is screaming from the crowd.

He take a bite, while brainstorming for the next Terra idea.
> Should I continue Glooboard? It was fun, but it just a simple placeholder project during the exam week.
>
> Over The AI? No..., that was hell.
> 
> DNA Sequence Symphony? Ummm... Maybe next time.
>
> I need a new project.

Suddenly, an idea struct his mind:
> What if, I make a website-maker, but heavily themed around bento-style UI? Wait... Let's take it a bit more extreme, what about lunchbox-style UI?

At that moment, the my-lunchbox project was born.

---

Introducing: My Lunchbox!

A website-maker themed around literal lunchbox. Featuring:
1. 'Dynamic' row and column layout
2. Text (with fonts and styles!)
3. Image
4. And umm... yeah, more coming soon (spoiler: `lunchbox sharing in the future`)

![preview](images/readme-preview.png)

# How this was built?
This project is written in React + TypeScript with Visual Studio Code as the editor and published with GitHub Pages for the frontend.

## How this works?
So, a `lunchbox` is made from a collection of `Compartment`s, either `ColumnCompartments` or `RowCompartments`. A `Compartment` can hold another `Compartment` or a `Part`. `Part` is the one who contains the text/image/etc (in the futures).

When you nest `Compartment`s and `Part`s together below the `master`, you got a 'lunchbox tree'. Everytime a `Compartment` got modified, the tree will be reconstructed, therefore triggering React update.

# Try it
Head to https://nastar-forever.github.io/my-lunchbox to try it!