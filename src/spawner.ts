// This is a component file. You can use this file to define a custom component for your project.
// This component will appear as a custom component in the editor.

import * as ecs from '@8thwall/ecs'  // This is how you access the ecs library.
const {THREE} = window as any

const SpawnerState = {
  LOADING: 'loading',
  DONE: 'DONE',
}

ecs.registerComponent({
  name: 'spawner',
  schema: {
    // Add data that can be configured on the component.
    entityAmount: ecs.ui8,
    spawnSpeed: ecs.ui32,
  },
  schemaDefaults: {
    // Add defaults for the schema fields.
    entityAmount: 10,
    spawnSpeed: 500,
  },
  stateMachine: (component) => {
    const {schemaAttribute, eid, world} = component
    const doneTrigger = ecs.defineTrigger()

    ecs.defineState(SpawnerState.LOADING)
      .initial()
      .onEnter(() => {
        const {entityAmount, spawnSpeed} = schemaAttribute.get(eid)

        for (let i = 0; i < entityAmount; i++) {
          setTimeout(() => {
            const newEntity = world.createEntity()
            ecs.GltfModel.set(world, newEntity, {
              url: 'assets/cow.glb',
              animationClip: 'Animation',
              loop: true,
            })

            ecs.ScaleAnimation.set(world, newEntity, {
              fromX: 0.1,
              fromY: 0.1,
              fromZ: 0.1,
              toX: 1,
              toY: 1,
              toZ: 1,
              duration: 300,
              loop: false,
            })

            ecs.Collider.set(world, newEntity, {
              shape: ecs.ColliderShape.Cylinder,
              radius: 1,
              height: 1,
              mass: 1,
              gravityFactor: 0,
            })

            const cameraPos = ecs.Position.get(world, world.camera.getActiveEid())
            const randX = THREE.MathUtils.randInt(-4, 4)
            // Get random offset for new entity
            ecs.Position.set(world, newEntity, {
              x: randX + cameraPos.x,
              y: 0.3,
              z: THREE.MathUtils.randInt(0, 10) * -1,
            })
          }, i * spawnSpeed)
        }

        setTimeout(() => doneTrigger.trigger(), entityAmount * spawnSpeed)
      })
      .onTrigger(doneTrigger, SpawnerState.DONE)

    ecs.defineState(SpawnerState.DONE)
      .onEnter(() => {
        console.log('all done!')
      })
  },
})
