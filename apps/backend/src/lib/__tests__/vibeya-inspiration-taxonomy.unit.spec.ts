import {
  addMissingVibeyaInspirationTaxonomyGroups,
  DEFAULT_VIBEYA_INSPIRATION_TAXONOMY,
  isValidVibeyaInspirationTaxonomy,
} from "../vibeya-inspiration-taxonomy"

describe("addMissingVibeyaInspirationTaxonomyGroups", () => {
  it("upgrades legacy admin taxonomy and assigns the phone pouch to Custom Bags", () => {
    const { groups: _groups, ...legacyTaxonomy } = DEFAULT_VIBEYA_INSPIRATION_TAXONOMY
    const legacy = {
      ...legacyTaxonomy,
      product: legacyTaxonomy.product.map((option) => ({ ...option, group: "Bags & Backpacks" })),
    }

    const upgraded = addMissingVibeyaInspirationTaxonomyGroups(legacy, DEFAULT_VIBEYA_INSPIRATION_TAXONOMY)

    expect(isValidVibeyaInspirationTaxonomy(upgraded)).toBe(true)
    expect(upgraded).toMatchObject({
      product: expect.arrayContaining([
        expect.objectContaining({ value: "phone-pouch", group: "custom-bags" }),
      ]),
      groups: DEFAULT_VIBEYA_INSPIRATION_TAXONOMY.groups,
    })
  })

  it("leaves current taxonomy untouched", () => {
    expect(addMissingVibeyaInspirationTaxonomyGroups(DEFAULT_VIBEYA_INSPIRATION_TAXONOMY, DEFAULT_VIBEYA_INSPIRATION_TAXONOMY))
      .toBe(DEFAULT_VIBEYA_INSPIRATION_TAXONOMY)
  })
})
