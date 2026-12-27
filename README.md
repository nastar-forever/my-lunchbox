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

Theoretically, the layout can form non-grid system, but the current interface configuration locks it with the grid-like system. The side effect from this system is the lunchbox would lack forms of asymmetry, so merging feature is required.

Merging would replace the type of the affected `Part`s to `PartReference`s that points to an `anchor`, creating a `group`. `anchor` is the real part that shows visually while the references get hidden and overlapped by the `anchor`. When resizing, the action would be synced to all members of the `group`. This is done to ensure there are no weird noclip behaviours.

The resizing mechanism itself relies on React-TypeScript inserted CSS formula to account for the CSS variables for appearance customizations.

About the appearance customization, all of the editable visual identity of a `Part` or `Compartment` is embedded with CSS variables. To edit the appearance, React-TypeScript only needs to override those variables.

# Try it
Head to https://nastar-forever.github.io/my-lunchbox to try it!

## Row and Column System
The lunchbox is made with grid-like system. You can use the "+" button at the right side to create new rows or at top to create new columns. You can also resize rows and columns by hovering into a compartment and drag-click the "." button.

To delete a row/column, hit the "-" button on the right side or the top side.

[creation_resize_delete.webm](https://github.com/user-attachments/assets/5ac2b29d-0097-4a57-b5d4-fc64a21cb39d)

### Merging
Compartments can be merged in four direction. Click the arrow button to merge a compartment with it's neighbors. Merging can be used to create asymmetry.

[merging_unmerging.webm](https://github.com/user-attachments/assets/f92aab9c-a477-46f3-a851-350dac2fb433)

> [!NOTE]
> You cannot merge together merged parts with other merged parts. Unmerge the parts first.
>
> It is important that the compartment you're hovering on will take superiority when merging, that means the absorbed part contents would be lost.


## Editing The Appearance
You can edit the appearance of the lunchbox by pressing "Edit Lunchbox" button at the top. This would open a panel to edit the entire lunchbox.

Compartments can also have their own appearance. By default, it is set to follow the lunchbox appearance. Uncheck "Inherit master" to detach the appearance from master and edit it freely. Compartments also supports 'sharping' at all four of their corners. This is useful when dealing with cabinet-like layout.

[editing_part_compart.webm](https://github.com/user-attachments/assets/00ec8bdc-0526-4c1e-bc0c-cf2feb6adafd)

### Resizing the Lunchbox
The lunchbox can also be resized. To do so, click-and drag the "..." button at the bottom of the lunchbox. It is important to note that a lunchbox can only be resized vertically. To reset a lunchbox to it's original size, press "^" button at the bottom of the lunchbox.

[resizing-master.webm](https://github.com/user-attachments/assets/133fbccc-f152-44a0-9ec2-1a8764b71fef)


### Copying Settings
You can set the appearance of a compartment by copying another compartment appearance. To do this, hit "Edit Compartment" > "Copy settings from...", then, hover your cursor to the target compartment who settings want to be copied from and click. You can press escape to cancel this action.

[copy-style.webm](https://github.com/user-attachments/assets/d95d1e1e-44e5-48cc-adaf-bc13cfa94de9)



## Parts
Part is the actual content of the compartments. Currently, there are two types of parts that are available: Text and Image (possibly more parts in the future). Each part types have their own unique settings.

Hit "+ Add" to show a panel for part creation. After creating a part, you can edit their properties by clicking on "Edit Content". It is important to not getting confused by "Edit Content" and "Edit Compartment".

[part_creation.webm](https://github.com/user-attachments/assets/788c5c50-a13f-4465-af05-09193c60f016)

### Deleting Parts
To delete a part, you can hit "Delete Content" button placed below/beside "Edit Content" button.

[part_deletion.webm](https://github.com/user-attachments/assets/1e69b330-d1da-416b-8bae-919dff841c12)


## Saving and Loading a Lunchbox
Your Lunchbox can be saved locally. To do so, press "Save Lunchbox" at the bottom of the screen. You are then presented with a dialogue, asking you to name the lunchbox save. In order to load a lunchbox, simply click "Load Lunchbox" and select the desired lunchbox. In the "Load Lunchbox" dialogue, there is also an option to delete a saved lunchbox. Please note that a saved lunchbox is forever gone if deleted unless it was shared (please refer to lunchbox sharing section).

[save-load-delete-lunchboxes.webm](https://github.com/user-attachments/assets/ac7e0833-0df0-4aaa-866e-adee43179d1d)

## Sharing and Remixing
If you are pleased with your lunchbox, you can share your lunchbox to so your friends can see it! To share your lunchbox, press "Share Lunchbox" at the bottom of the screen, then you will asked to fill three fields:
1. Lunchbox name: This name would be used in the link and must be unique. Your lunchbox then would be live at https://nastar-forever.github.io/my-lunchbox/see/LUNCHBOX_NAME. Lunchbox name must at least be three characters long and cannot be more than 20 characters. Lunchbox name can only contain alphanumeric character + underscores (_) and cannot contain spaces.
2. Lunchbox title: This would serve as the title for your lunchbox. It can contain any characters but cannot exceed 50 characters.
3. Author name: This serves as the non-exclusive identifier for your lunchbox. Same width lunchbox name, author name also needs to be three characters long and cannot exceed 20 characters, but author name can contain any characters like Lunchbox title.
> [!IMPORTANT]
> Because the no-account nature of the site, when shared, there is no way to take down your lunchbox nor revoke the link and that lunchbox name wouldn't be available for new lunchboxes.

You can remix your friend's lunchbox by opening the shared link and click "Remix Lunchbox" below the lunchbox author name.

[sharing-remixing.webm](https://github.com/user-attachments/assets/dd844b73-ae8c-4c0f-8d27-0ebbd9fb0b0d)

