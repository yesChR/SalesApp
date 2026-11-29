import {Bars} from "@gravity-ui/icons";
import {Button, Drawer} from "@heroui/react";

import {NavList} from "./NavList";

export function Navigation() {
  return (
    <Drawer>
      <Button variant="ghost" isIconOnly aria-label="Abrir menú" className="text-white md:hidden">
        <Bars />
      </Button>
      <Drawer.Backdrop>
        <Drawer.Content placement="left">
          <Drawer.Dialog>
            <Drawer.CloseTrigger />
            <Drawer.Header>
              <Drawer.Heading>Navigation</Drawer.Heading>
            </Drawer.Header>
            <Drawer.Body>
              <NavList />
            </Drawer.Body>
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    </Drawer>
  );
}
