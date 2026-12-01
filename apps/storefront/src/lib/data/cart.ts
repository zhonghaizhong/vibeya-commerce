"use server"

import { sdk } from "@lib/config"
import medusaError from "@lib/util/medusa-error"
import { isSupportedMarketCountry } from "@lib/vibeya/markets"
import { HttpTypes } from "@medusajs/types"
import { revalidateTag } from "next/cache"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import {
  getAuthHeaders,
  getCacheOptions,
  getCacheTag,
  getCartId,
  removeCartId,
  removeLegacyCartId,
  setCartId,
} from "./cookies"
import { getRegion } from "./regions"
import { getLocale, setLocaleCookie } from "./locale-actions"
import { getMarketDefaultLocale } from "@lib/util/market-locale"

/**
 * Retrieves a cart by its ID. If no ID is provided, it will use the cart ID from the cookies.
 * @param cartId - optional - The ID of the cart to retrieve.
 * @returns The cart object if found, or null if not found.
 */
export async function retrieveCart(cartId?: string, fields?: string) {
  const id = cartId || (await getCartId())
  fields ??=
    "*items, *region, *items.product, *items.variant, *items.thumbnail, *items.metadata, +items.total, *promotions, +shipping_methods.name"

  if (!id) {
    return null
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("carts")),
  }

  return await sdk.client
    .fetch<HttpTypes.StoreCartResponse>(`/store/carts/${id}`, {
      method: "GET",
      query: {
        fields,
      },
      headers,
      next,
      cache: "force-cache",
    })
    .then(({ cart }: { cart: HttpTypes.StoreCart }) => cart)
    .catch(() => null)
}

/** Retrieves only the shopper's cart assigned to the requested market. */
export async function retrieveCartForCountry(countryCode: string) {
  const normalizedCountryCode = countryCode.toLowerCase()
  const region = await getRegion(normalizedCountryCode)
  if (!region) {
    return null
  }

  const cartId = await getCartId(normalizedCountryCode)
  if (!cartId) return null

  const cart = await retrieveCart(cartId)
  return cart?.region_id === region.id ? cart : null
}

export async function getOrSetCart(countryCode: string) {
  const region = await getRegion(countryCode)

  if (!region) {
    throw new Error(`Region not found for country code: ${countryCode}`)
  }

  const normalizedCountryCode = countryCode.toLowerCase()
  const scopedCartId = await getCartId(normalizedCountryCode)
  let cart = scopedCartId ? await retrieveCart(scopedCartId) : null
  if (cart?.region_id !== region.id) {
    cart = null
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  if (!cart) {
    const locale = await getLocale()
    const cartResp = await sdk.store.cart.create(
      { region_id: region.id, locale: locale || undefined },
      {},
      headers
    )
    cart = cartResp.cart
    await setCartId(cart.id, normalizedCountryCode)
    await removeLegacyCartId()

    const cartCacheTag = await getCacheTag("carts")
    revalidateTag(cartCacheTag, { expire: 0 })
  }

  return cart
}

export async function updateCart(data: HttpTypes.StoreUpdateCart, cartIdOverride?: string) {
  const cartId = cartIdOverride || (await getCartId())

  if (!cartId) {
    throw new Error("No existing cart found, please create one before updating")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.cart
    .update(cartId, data, {}, headers)
    .then(async ({ cart }: { cart: HttpTypes.StoreCart }) => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag, { expire: 0 })

      return cart
    })
    .catch(medusaError)
}

export async function addToCart({
  variantId,
  quantity,
  countryCode,
}: {
  variantId: string
  quantity: number
  countryCode: string
}) {
  if (!variantId) {
    throw new Error("Missing variant ID when adding to cart")
  }

  const cart = await getOrSetCart(countryCode)

  if (!cart) {
    throw new Error("Error retrieving or creating cart")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  await sdk.store.cart
    .createLineItem(
      cart.id,
      {
        variant_id: variantId,
        quantity,
      },
      {},
      headers
    )
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag, { expire: 0 })
    })
    .catch(medusaError)
}

export async function updateLineItem({
  lineId,
  quantity,
}: {
  lineId: string
  quantity: number
}) {
  if (!lineId) {
    throw new Error("Missing lineItem ID when updating line item")
  }

  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("Missing cart ID when updating line item")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  await sdk.store.cart
    .updateLineItem(cartId, lineId, { quantity }, {}, headers)
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag, { expire: 0 })
    })
    .catch(medusaError)
}

export async function deleteLineItem(lineId: string) {
  if (!lineId) {
    throw new Error("Missing lineItem ID when deleting line item")
  }

  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("Missing cart ID when deleting line item")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  await sdk.store.cart
    .deleteLineItem(cartId, lineId, {}, headers)
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag, { expire: 0 })
    })
    .catch(medusaError)
}

export async function setShippingMethod({
  cartId,
  shippingMethodId,
}: {
  cartId: string
  shippingMethodId: string
}) {
  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.cart
    .addShippingMethod(cartId, { option_id: shippingMethodId }, {}, headers)
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })
    })
    .catch(medusaError)
}

export async function initiatePaymentSession(
  cart: HttpTypes.StoreCart,
  data: HttpTypes.StoreInitializePaymentSession
) {
  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.payment
    .initiatePaymentSession(cart, data, {}, headers)
    .then(async (resp) => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })
      return resp
    })
    .catch(medusaError)
}

export async function applyPromotions(codes: string[]) {
  const cartId = await getCartId()

  if (!cartId) {
    throw new Error("No existing cart found")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  return sdk.store.cart
    .update(cartId, { promo_codes: codes }, {}, headers)
    .then(async () => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })

      const fulfillmentCacheTag = await getCacheTag("fulfillment")
      revalidateTag(fulfillmentCacheTag, { expire: 0 })
    })
    .catch(medusaError)
}

export async function submitPromotionForm(
  currentState: unknown,
  formData: FormData
) {
  const code = formData.get("code")?.toString() ?? ""
  try {
    await applyPromotions([code])
  } catch (error) {
    return error instanceof Error ? error.message : String(error)
  }
}

// TODO: Pass a POJO instead of a form entity here
export async function setAddresses(currentState: unknown, formData: FormData) {
  try {
    if (!formData) {
      throw new Error("No form data found when setting addresses")
    }
    const getValue = (name: string) => {
      const value = formData.get(name)
      return typeof value === "string" ? value : null
    }
    const countryCode = getValue("shipping_address.country_code")?.toLowerCase()
    const cartId = await getCartId(countryCode ?? undefined)
    if (!cartId) {
      throw new Error("No existing cart found when setting addresses")
    }
    const shippingPhone = getValue("shipping_address.phone")?.trim()
    if (!shippingPhone) {
      return "Please enter a phone number for the shipping address."
    }
    const shippingAddress = {
      first_name: getValue("shipping_address.first_name"),
      last_name: getValue("shipping_address.last_name"),
      address_1: getValue("shipping_address.address_1"),
      address_2: "",
      company: getValue("shipping_address.company"),
      postal_code: getValue("shipping_address.postal_code"),
      city: getValue("shipping_address.city"),
      country_code: getValue("shipping_address.country_code"),
      province: getValue("shipping_address.province"),
      phone: shippingPhone,
    }
    const data: HttpTypes.StoreUpdateCart = {
      shipping_address: shippingAddress,
      email: getValue("email"),
    }

    const sameAsBilling = formData.get("same_as_billing")
    if (sameAsBilling === "on") data.billing_address = shippingAddress

    if (sameAsBilling !== "on")
      data.billing_address = {
        first_name: getValue("billing_address.first_name"),
        last_name: getValue("billing_address.last_name"),
        address_1: getValue("billing_address.address_1"),
        address_2: "",
        company: getValue("billing_address.company"),
        postal_code: getValue("billing_address.postal_code"),
        city: getValue("billing_address.city"),
        country_code: getValue("billing_address.country_code"),
        province: getValue("billing_address.province"),
        phone: getValue("billing_address.phone"),
      }
    await updateCart(data, cartId)

  } catch (error) {
    return error instanceof Error ? error.message : String(error)
  }

  redirect(
    `/${formData.get("shipping_address.country_code")}/checkout?step=delivery`
  )
}

/**
 * Places an order for a cart. If no cart ID is provided, it will use the cart ID from the cookies.
 * @param cartId - optional - The ID of the cart to place an order for.
 * @returns The cart object if the order was successful, or null if not.
 */
export async function placeOrder(cartId?: string) {
  const id = cartId || (await getCartId())

  if (!id) {
    throw new Error("No existing cart found when placing an order")
  }

  const cart = await retrieveCart(id)
  if (!cart?.shipping_address?.phone?.trim()) {
    throw new Error("Please enter a phone number for the shipping address before placing your order.")
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const cartRes = await sdk.store.cart
    .complete(id, {}, headers)
    .then(async (cartRes) => {
      const cartCacheTag = await getCacheTag("carts")
      revalidateTag(cartCacheTag, { expire: 0 })
      return cartRes
    })
    .catch(medusaError)

  if (cartRes?.type === "order") {
    const countryCode =
      cartRes.order.shipping_address?.country_code?.toLowerCase()

    const orderCacheTag = await getCacheTag("orders")
    revalidateTag(orderCacheTag, { expire: 0 })

    await removeCartId(countryCode)
    redirect(`/${countryCode}/order/${cartRes?.order.id}/confirmed`)
  }

  return cartRes.cart
}

/**
 * Updates the selected market and revalidates market-sensitive caches.
 * Navigation is left to the caller so the browser can go straight to the
 * selected market homepage without an intermediate redirect.
 */
export async function updateRegion(countryCode: string) {
  const normalizedCountryCode = countryCode.toLowerCase()
  if (!isSupportedMarketCountry(normalizedCountryCode)) {
    throw new Error("This shipping destination is not supported.")
  }
  const region = await getRegion(normalizedCountryCode)

  if (!region) {
    throw new Error(`Region not found for country code: ${countryCode}`)
  }

  // Save the market and its default language in one server action so the
  // browser performs a single navigation directly to the selected homepage.
  await setLocaleCookie(getMarketDefaultLocale(normalizedCountryCode))

  const regionCacheTag = await getCacheTag("regions")
  revalidateTag(regionCacheTag, { expire: 0 })

  const productsCacheTag = await getCacheTag("products")
  revalidateTag(productsCacheTag, { expire: 0 })

  const cookieStore = await cookies()
  await removeLegacyCartId()
  cookieStore.set("vibeya_destination_country", normalizedCountryCode, {
    maxAge: 60 * 60 * 24 * 365,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  })

  return normalizedCountryCode
}

export async function listCartOptions(countryCode?: string) {
  const cartId = await getCartId(countryCode)
  const headers = {
    ...(await getAuthHeaders()),
  }
  const next = {
    ...(await getCacheOptions("shippingOptions")),
  }

  return await sdk.client.fetch<{
    shipping_options: HttpTypes.StoreCartShippingOption[]
  }>("/store/shipping-options", {
    query: { cart_id: cartId },
    next,
    headers,
    cache: "force-cache",
  })
}
